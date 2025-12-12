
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
  method: "IMPS" | "NEFT" | "RTGS";
};

const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const methods: ("IMPS" | "NEFT" | "RTGS")[] = ["IMPS", "NEFT", "RTGS"];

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
    <Card className="shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>Withdrawal History</CardTitle>
            <CardDescription>A record of your past withdrawals.</CardDescription>
        </div>
        <Button variant="outline" onClick={onBack}><ArrowLeft className="mr-2 h-4 w-4" />Back to Dashboard</Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Bank</TableHead>
              <TableHead>Account No.</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdrawals.map((withdrawal) => (
              <TableRow key={withdrawal.id}>
                <TableCell className="font-medium">{withdrawal.id}</TableCell>
                <TableCell>{withdrawal.date}</TableCell>
                <TableCell>{withdrawal.bank}</TableCell>
                <TableCell>{withdrawal.accountNumber}</TableCell>
                <TableCell>{withdrawal.method}</TableCell>
                <TableCell className="text-right">{`₹${withdrawal.amount.toLocaleString('en-IN')}`}</TableCell>
                <TableCell className="text-center">
                    <Badge variant={getStatusVariant(withdrawal.status)}>{withdrawal.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
