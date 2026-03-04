
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

type Withdrawal = {
  id: string;
  amount: number;
  date: string;
  status: "Completed" | "Failed";
  bank: string;
  accountNumber: string;
  method: "IMPS" | "NEFT";
};

const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const methods: ("IMPS" | "NEFT")[] = ["IMPS", "NEFT"];

const generateRandomWithdrawal = (date: Date): Withdrawal => {
    const randomBank = banks[Math.floor(Math.random() * banks.length)];
    const randomMethod = methods[Math.floor(Math.random() * methods.length)];
    const randomStatus: "Completed" | "Failed" = Math.random() > 0.1 ? "Completed" : "Failed";
    const randomAmount = Math.floor(Math.random() * 9000) + 1000; // Ensure 4-digit amount
    const accountNumber = `xxxx-xxxx-${Math.floor(Math.random() * 9000) + 1000}`;
    const transactionId = Math.random().toString(36).substring(2, 12).toUpperCase();

    return {
        id: transactionId,
        amount: randomAmount,
        date: date.toISOString().split('T')[0],
        status: randomStatus,
        bank: randomBank,
        accountNumber: accountNumber,
        method: randomMethod,
    };
};


const getStatusVariant = (status: Withdrawal['status']) => {
    switch (status) {
        case "Completed": return "default";
        case "Failed": return "destructive";
    }
}

type WithdrawalHistoryProps = {
    onBack: () => void;
}

export function WithdrawalHistory({ onBack }: WithdrawalHistoryProps) {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  useEffect(() => {
    const today = new Date();
    const history: Withdrawal[] = [];
    for (let i = 0; i < 30; i++) { // Generate history for the last 30 days
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        history.push(generateRandomWithdrawal(date));
    }
    setWithdrawals(history);
  }, []);

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
            <CardTitle className="text-xl sm:text-2xl">Withdrawal History</CardTitle>
            <CardDescription className="text-sm">A record of your past withdrawals.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onBack} className="w-full sm:w-auto">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </CardHeader>
      <CardContent className="p-0 sm:p-6">
        <div className="relative w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="whitespace-nowrap">Transaction ID</TableHead>
                <TableHead className="whitespace-nowrap">Date</TableHead>
                <TableHead className="whitespace-nowrap">Bank</TableHead>
                <TableHead className="whitespace-nowrap">Account No.</TableHead>
                <TableHead className="whitespace-nowrap">Method</TableHead>
                <TableHead className="text-right whitespace-nowrap">Amount</TableHead>
                <TableHead className="text-center whitespace-nowrap">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {withdrawals.map((withdrawal) => (
                <TableRow key={withdrawal.id}>
                  <TableCell className="font-medium text-xs sm:text-sm">{withdrawal.id}</TableCell>
                  <TableCell className="text-xs sm:text-sm">{withdrawal.date}</TableCell>
                  <TableCell className="text-xs sm:text-sm">{withdrawal.bank}</TableCell>
                  <TableCell className="text-xs sm:text-sm">{withdrawal.accountNumber}</TableCell>
                  <TableCell className="text-xs sm:text-sm">{withdrawal.method}</TableCell>
                  <TableCell className="text-right text-xs sm:text-sm font-semibold">{`₹${withdrawal.amount.toLocaleString('en-IN')}`}</TableCell>
                  <TableCell className="text-center">
                      <Badge variant={getStatusVariant(withdrawal.status)} className="text-[10px] sm:text-xs">
                        {withdrawal.status}
                      </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
