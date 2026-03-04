
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Landmark, IndianRupee, User, Hash, Calendar } from "lucide-react";
import { useEffect, useState } from "react";

type Withdrawal = {
  id: string;
  amount: number;
  date: string;
  status: "Completed" | "Failed";
  bank: string;
  accountNumber: string;
  method: "IMPS" | "NEFT";
  accountHolder: string;
};

const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const methods: ("IMPS" | "NEFT")[] = ["IMPS", "NEFT"];
const indianNames = [
  "Aarav Sharma", "Priya Patel", "Vivaan Gupta", "Ananya Singh", "Aditya Kumar", 
  "Diya Shah", "Vihaan Mehta", "Saanvi Joshi", "Arjun Reddy", "Rohan Naidu",
  "Ishaan Verma", "Kavya Malhotra", "Sai Krishna", "Meera Iyer", "Rahul Dravid"
];

const generateRandomWithdrawal = (date: Date): Withdrawal => {
    const randomBank = banks[Math.floor(Math.random() * banks.length)];
    const randomMethod = methods[Math.floor(Math.random() * methods.length)];
    const randomName = indianNames[Math.floor(Math.random() * indianNames.length)];
    const randomStatus: "Completed" | "Failed" = Math.random() > 0.1 ? "Completed" : "Failed";
    const randomAmount = Math.floor(Math.random() * 9000) + 1000;
    const accountNumber = `xxxx-xxxx-${Math.floor(Math.random() * 9000) + 1000}`;
    
    // Generate a 12-digit random number as a string for TXN ID
    const transactionId = Math.floor(100000000000 + Math.random() * 900000000000).toString();

    return {
        id: transactionId,
        amount: randomAmount,
        date: date.toISOString().split('T')[0],
        status: randomStatus,
        bank: randomBank,
        accountNumber: accountNumber,
        method: randomMethod,
        accountHolder: randomName,
    };
};

const getStatusVariant = (status: Withdrawal['status']) => {
    switch (status) {
        case "Completed": return "success";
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
    for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        history.push(generateRandomWithdrawal(date));
    }
    setWithdrawals(history);
  }, []);

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow overflow-hidden w-full border-none sm:border bg-background">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-6 bg-muted/20">
        <div className="space-y-1">
            <CardTitle className="text-xl sm:text-2xl font-bold">Withdrawal History</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">Detailed record of your recent fund transfers.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onBack} className="w-full sm:w-auto">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </CardHeader>
      
      <CardContent className="p-0 sm:p-6">
        {/* Mobile View: Vertical cards ensure all details are visible without horizontal scroll */}
        <div className="block sm:hidden divide-y divide-border/50">
          {withdrawals.length > 0 ? (
            withdrawals.map((withdrawal) => (
              <div key={withdrawal.id} className="p-4 space-y-3 bg-background hover:bg-muted/5 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-primary" />
                        <span className="text-sm font-bold text-foreground">{withdrawal.accountHolder}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Landmark className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{withdrawal.bank}</span>
                    </div>
                  </div>
                  <Badge variant={getStatusVariant(withdrawal.status)} className="text-[10px] px-2 h-5 font-bold uppercase tracking-wider">
                    {withdrawal.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] py-1 border-y border-border/30">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1 text-muted-foreground font-semibold uppercase tracking-tighter">
                        <Hash className="h-3 w-3" />
                        <span>TXN ID</span>
                    </div>
                    <p className="font-mono font-bold text-foreground text-[12px]">{withdrawal.id}</p>
                  </div>
                  <div className="space-y-0.5 text-right">
                    <div className="flex items-center justify-end gap-1 text-muted-foreground font-semibold uppercase tracking-tighter">
                        <Calendar className="h-3 w-3" />
                        <span>Date</span>
                    </div>
                    <p className="font-medium text-foreground">{withdrawal.date}</p>
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono font-medium text-muted-foreground">{withdrawal.accountNumber}</span>
                        <Badge variant="outline" className="text-[9px] px-1 h-4 font-bold border-primary/20 bg-primary/5">{withdrawal.method}</Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-foreground flex items-center justify-end">
                        <IndianRupee className="h-4 w-4 mr-0.5 text-primary" />
                        {withdrawal.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-10 text-center text-muted-foreground">No records found.</div>
          )}
        </div>

        {/* Desktop View: Traditional Table for larger screens */}
        <div className="hidden sm:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="font-bold">Account Holder</TableHead>
                <TableHead className="font-bold">Transaction ID</TableHead>
                <TableHead className="font-bold">Date</TableHead>
                <TableHead className="font-bold">Bank</TableHead>
                <TableHead className="font-bold">Method</TableHead>
                <TableHead className="text-right font-bold">Amount</TableHead>
                <TableHead className="text-center font-bold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {withdrawals.map((withdrawal) => (
                <TableRow key={withdrawal.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="text-sm font-bold">{withdrawal.accountHolder}</TableCell>
                  <TableCell className="font-mono text-xs font-bold text-primary">{withdrawal.id}</TableCell>
                  <TableCell className="text-sm whitespace-nowrap">{withdrawal.date}</TableCell>
                  <TableCell className="text-sm font-semibold text-muted-foreground">{withdrawal.bank}</TableCell>
                  <TableCell className="text-sm">
                    <Badge variant="outline" className="font-bold text-[10px]">{withdrawal.method}</Badge>
                  </TableCell>
                  <TableCell className="text-right text-sm font-black text-foreground">{`₹${withdrawal.amount.toLocaleString('en-IN')}`}</TableCell>
                  <TableCell className="text-center">
                      <Badge variant={getStatusVariant(withdrawal.status)} className="text-[10px] font-bold uppercase">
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
