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
  method: "IMPS" | "NEFT" | "RTGS";
};

const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const statuses: Withdrawal['status'][] = ["Completed", "Pending", "Failed"];
const methods: Withdrawal['method'][] = ["IMPS", "NEFT", "RTGS"];
const months = [9, 10, 11];

const mockWithdrawals: Withdrawal[] = Array.from({ length: 50 }, (_, i) => {
    const isLargeAmount = Math.random() < 0.2; // 20% chance for a 5-digit amount
    const amount = isLargeAmount 
        ? Math.floor(Math.random() * 90000) + 10000 
        : Math.floor(Math.random() * 9000) + 1000;
    
    const day = Math.floor(Math.random() * 28) + 1;
    const month = months[Math.floor(Math.random() * months.length)];

    return {
        id: `W${(i + 1).toString().padStart(3, '0')}`,
        amount: amount,
        date: `2025-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        bank: banks[Math.floor(Math.random() * banks.length)],
        accountNumber: `xxxx-xxxx-${(Math.floor(Math.random() * 9000) + 1000)}`,
        method: isLargeAmount 
            ? (Math.random() > 0.5 ? "NEFT" : "RTGS") 
            : "IMPS",
    };
}).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());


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
            <CardDescription>A record of your past withdrawals from 2025.</CardDescription>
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
