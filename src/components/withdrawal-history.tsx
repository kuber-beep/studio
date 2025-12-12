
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

const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const statuses: Withdrawal['status'][] = ["Completed", "Completed", "Failed"];
const methods: Withdrawal['method'][] = ["IMPS", "NEFT", "RTGS"];

const generateMockWithdrawals = (): Withdrawal[] => {
  const withdrawals: Withdrawal[] = [];
  const today = new Date();

  for (let i = 0; i < 50; i++) {
    const date = new Date();
    date.setDate(today.getDate() - i);

    const amount = Math.floor(Math.random() * 9000) + 1000; // Random 4-digit amount

    const withdrawal: Withdrawal = {
      id: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      amount: amount,
      date: date.toISOString().split('T')[0], // Format as YYYY-MM-DD
      status: statuses[Math.floor(Math.random() * statuses.length)],
      bank: banks[Math.floor(Math.random() * banks.length)],
      accountNumber: `xxxx-xxxx-${(Math.floor(Math.random() * 9000) + 1000)}`,
      method: amount > 200000 ? "RTGS" : (amount > 10000 ? "NEFT" : "IMPS"),
    };
    withdrawals.push(withdrawal);
  }
  return withdrawals.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const mockWithdrawals = generateMockWithdrawals();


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
            <CardDescription>A record of your past daily withdrawals.</CardDescription>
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
