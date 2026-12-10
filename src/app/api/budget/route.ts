import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type {
  BudgetAllocationDTO,
  BudgetSummaryDTO,
  BudgetTransactionDTO,
  TransactionType,
} from "@/lib/types";
import { jsonError, requireAdmin } from "@/app/api/_utils";
import { getCurrentFiscalYear } from "@/lib/fiscal-year";

function serializeTransaction(tx: {
  id: number;
  allocationId: number;
  title: string;
  vendor: string;
  amount: number;
  type: string;
  referenceNo: string;
  transactionDate: Date;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}): BudgetTransactionDTO {
  return {
    ...tx,
    type: tx.type as TransactionType,
    transactionDate: tx.transactionDate.toISOString(),
    createdAt: tx.createdAt.toISOString(),
    updatedAt: tx.updatedAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  try {
    const fyRaw = request.nextUrl.searchParams.get("fiscalYear");
    const explicitFy =
      fyRaw && Number.isInteger(Number(fyRaw)) ? Number(fyRaw) : null;
    let fiscalYear = explicitFy ?? getCurrentFiscalYear();

    let allocations = await prisma.budgetAllocation.findMany({
      where: { fiscalYear },
      include: {
        transactions: {
          orderBy: { transactionDate: "desc" },
        },
      },
      orderBy: { allocatedAmount: "desc" },
    });

    if (explicitFy === null && allocations.length === 0) {
      const latest = await prisma.budgetAllocation.findFirst({
        orderBy: { fiscalYear: "desc" },
        select: { fiscalYear: true },
      });
      if (latest && latest.fiscalYear !== fiscalYear) {
        fiscalYear = latest.fiscalYear;
        allocations = await prisma.budgetAllocation.findMany({
          where: { fiscalYear },
          include: {
            transactions: {
              orderBy: { transactionDate: "desc" },
            },
          },
          orderBy: { allocatedAmount: "desc" },
        });
      }
    }

    const recentTransactionsRows = await prisma.budgetTransaction.findMany({
      where: { allocation: { fiscalYear } },
      orderBy: { transactionDate: "desc" },
      take: 15,
    });

    const totalAllocated = allocations.reduce(
      (sum, a) => sum + a.allocatedAmount,
      0,
    );
    const totalUtilized = allocations.reduce(
      (sum, a) => sum + a.utilizedAmount,
      0,
    );
    const remainingBalance = Math.max(0, totalAllocated - totalUtilized);
    const utilizationRate =
      totalAllocated > 0
        ? Math.round((totalUtilized / totalAllocated) * 100)
        : 0;

    const categories: BudgetAllocationDTO[] = allocations.map((a) => ({
      id: a.id,
      fiscalYear: a.fiscalYear,
      category: a.category,
      allocatedAmount: a.allocatedAmount,
      utilizedAmount: a.utilizedAmount,
      utilizationRate:
        a.allocatedAmount > 0
          ? Math.round((a.utilizedAmount / a.allocatedAmount) * 100)
          : 0,
      colorHex: a.colorHex,
      description: a.description,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
      transactions: a.transactions.map(serializeTransaction),
    }));

    const summary: BudgetSummaryDTO = {
      fiscalYear,
      totalAllocated,
      totalUtilized,
      remainingBalance,
      utilizationRate,
      categories,
      recentTransactions: recentTransactionsRows.map(serializeTransaction),
    };

    return NextResponse.json(summary);
  } catch (err) {
    console.error("GET /api/budget error:", err);
    return jsonError("Failed to fetch budget summary", 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      // Transaction payload
      allocationId?: number;
      title?: string;
      vendor?: string;
      amount?: number;
      type?: TransactionType;
      referenceNo?: string;
      transactionDate?: string;
      notes?: string;
      // Or Allocation payload
      fiscalYear?: number;
      category?: string;
      allocatedAmount?: number;
      utilizedAmount?: number;
      colorHex?: string;
      description?: string;
    };

    if (body.allocationId && body.title && typeof body.amount === "number") {
      const result = await prisma.$transaction(async (txClient) => {
        const tx = await txClient.budgetTransaction.create({
          data: {
            allocationId: body.allocationId!,
            title: body.title!.trim(),
            vendor: body.vendor?.trim() || "Barangay Disbursing Officer",
            amount: body.amount!,
            type: body.type ?? "EXPENSE",
            referenceNo:
              body.referenceNo?.trim() ||
              `DV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
            transactionDate: body.transactionDate
              ? new Date(body.transactionDate)
              : new Date(),
            notes: body.notes ?? null,
          },
        });

        await txClient.budgetAllocation.update({
          where: { id: body.allocationId! },
          data: {
            utilizedAmount: {
              increment: body.type === "ALLOCATION" ? 0 : body.amount!,
            },
          },
        });

        return tx;
      });

      return NextResponse.json(
        { transaction: serializeTransaction(result) },
        { status: 201 },
      );
    }

    if (!body.category?.trim() || typeof body.allocatedAmount !== "number") {
      return jsonError(
        "Provide either (allocationId, title, amount) for a transaction or (category, allocatedAmount) for an allocation",
        400,
      );
    }

    const created = await prisma.budgetAllocation.create({
      data: {
        fiscalYear: body.fiscalYear ?? getCurrentFiscalYear(),
        category: body.category.trim(),
        allocatedAmount: body.allocatedAmount,
        utilizedAmount: body.utilizedAmount ?? 0,
        colorHex: body.colorHex ?? "#FF4D94",
        description: body.description ?? null,
      },
    });

    return NextResponse.json(
      {
        allocation: {
          ...created,
          utilizationRate:
            created.allocatedAmount > 0
              ? Math.round(
                  (created.utilizedAmount / created.allocatedAmount) * 100,
                )
              : 0,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/budget error:", err);
    return jsonError("Failed to create budget entry", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      id?: number;
      allocatedAmount?: number;
      utilizedAmount?: number;
      description?: string;
      colorHex?: string;
      category?: string;
    };

    if (!body.id) return jsonError("Allocation id is required", 400);

    const existing = await prisma.budgetAllocation.findUnique({
      where: { id: body.id },
    });
    if (!existing) return jsonError("Budget allocation not found", 404);

    const updated = await prisma.budgetAllocation.update({
      where: { id: body.id },
      data: {
        category: body.category ?? existing.category,
        allocatedAmount: body.allocatedAmount ?? existing.allocatedAmount,
        utilizedAmount: body.utilizedAmount ?? existing.utilizedAmount,
        description:
          body.description !== undefined
            ? body.description
            : existing.description,
        colorHex: body.colorHex ?? existing.colorHex,
      },
    });

    return NextResponse.json({
      allocation: {
        ...updated,
        utilizationRate:
          updated.allocatedAmount > 0
            ? Math.round(
                (updated.utilizedAmount / updated.allocatedAmount) * 100,
              )
            : 0,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/budget error:", err);
    return jsonError("Failed to update budget allocation", 500);
  }
}
