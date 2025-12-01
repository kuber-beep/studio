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
  status: "Completed" | "Pending" | "Failed";
  bank: string;
  accountNumber: string;
};

const mockWithdrawals: Withdrawal[] = [
  { id: "W001", amount: 5000, date: "2024-07-28", status: "Completed", bank: "State Bank of India", accountNumber: "xxxx-xxxx-1234" },
  { id: "W002", amount: 12000, date: "2024-07-25", status: "Completed", bank: "HDFC Bank", accountNumber: "xxxx-xxxx-5678" },
  { id: "W003", amount: 3500, date: "2024-07-22", status: "Pending", bank: "ICICI Bank", accountNumber: "xxxx-xxxx-9012" },
  { id: "W004", amount: 7800, date: "2024-07-20", status: "Failed", bank: "Axis Bank", accountNumber: "xxxx-xxxx-3456" },
  { id: "W005", amount: 20000, date: "2024-07-18", status: "Completed", bank: "State Bank of India", accountNumber: "xxxx-xxxx-1234" },
];

const getStatusVariant = (status: Withdrawal['status']) => {
    switch (status) {
        case "Completed": return "default";
        case "Pending": return "secondary";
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
