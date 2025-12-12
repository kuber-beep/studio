
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type Withdrawal = {
  id: string;
  amount: number;
  date: string;
  status: "Completed" | "Failed";
  bank: string;
  accountNumber: string;
  method: "IMPS" | "NEFT" | "RTGS";
};

const mockWithdrawals: Withdrawal[] = [
    { id: "1357924680", amount: 25000, date: "2024-05-22", status: "Completed", bank: "State Bank of India", accountNumber: "xxxx-xxxx-1234", method: "IMPS" },
    { id: "2468013579", amount: 150000, date: "2024-05-21", status: "Completed", bank: "HDFC Bank", accountNumber: "xxxx-xxxx-5678", method: "NEFT" },
    { id: "9876543210", amount: 50000, date: "2024-05-20", status: "Failed", bank: "ICICI Bank", accountNumber: "xxxx-xxxx-9012", method: "IMPS" },
    { id: "1234567890", amount: 250000, date: "2024-05-19", status: "Completed", bank: "Axis Bank", accountNumber: "xxxx-xxxx-3456", method: "RTGS"},
    { id: "0987654321", amount: 75000, date: "2024-05-18", status: "Completed", bank: "Kotak Mahindra Bank", accountNumber: "xxxx-xxxx-7890", method: "NEFT" },
];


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
            {mockWithdrawals.map((withdrawal) => (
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
