"use client";

import { useState } from "react";
import { AddAccountDialog } from "./add-account-dialog";
import { WithdrawalDialog } from "./withdrawal-dialog";
import { CommissionDialog } from "./commission-dialog";
import { LiveTransactionDialog } from "./live-transaction-dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Landmark, User, Hash, Code, Wallet, Download, Percent, ChevronDown, PlusCircle, Activity, History, IndianRupee, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WithdrawalHistory } from "./withdrawal-history";
import { AvailableBalanceDialog } from "./available-balance-dialog";
import { useAuth } from "@/firebase";


export type AccountDetails = {
  accountType: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
};

export function Dashboard() {
  const [account, setAccount] = useState<AccountDetails | null>({
    accountType: "Current",
    bankName: "HDFC Bank",
    accountHolderName: "Gopinath",
    accountNumber: "987654321098",
    ifscCode: "HDFC0000014",
  });
  
  const [isAddAccountOpen, setAddAccountOpen] = useState(false);
  const [isWithdrawalDialogOpen, setWithdrawalDialogOpen] = useState(false);
  const [isCommissionDialogOpen, setCommissionDialogOpen] = useState(false);
  const [isLiveTransactionOpen, setLiveTransactionOpen] = useState(false);
  const [isAvailableBalanceOpen, setAvailableBalanceOpen] = useState(false);
  const [selectedAccountType, setSelectedAccountType] = useState<"Savings" | "Current" | "Corporate" | "">("");
  const [activeView, setActiveView] = useState<"dashboard" | "history">("dashboard");
  const auth = useAuth();


  const handleAccountAdd = (details: AccountDetails) => {
    setAccount(details);
  };
  
  const openAddAccountDialog = (type: "Savings" | "Current" | "Corporate") => {
    setSelectedAccountType(type);
    setAddAccountOpen(true);
  };

  const handleWithdrawal = (details: { fundType: string, accountNumber: string, ifscCode: string }) => {
    console.log("Withdrawal Details:", details);
    // Here you would typically handle the withdrawal logic
  };

  const handleWithdrawCommission = () => {
    console.log("Withdraw Commission clicked");
    // Here you would handle commission withdrawal logic, maybe open another dialog
    setWithdrawalDialogOpen(true);
  };

  const handleSignOut = () => {
    if (auth) {
      auth.signOut();
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 z-10">
        <div className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Wallet className="h-6 w-6" />
          <span>Indepay Hub</span>
        </div>
        <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setAvailableBalanceOpen(true)}><IndianRupee className="mr-2 h-4 w-4" /> Available Balance</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Account
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openAddAccountDialog("Savings")}>
                  Savings Account
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openAddAccountDialog("Current")}>
                  Current Account
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openAddAccountDialog("Corporate")}>
                  Corporate Account
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign Out">
              <LogOut className="h-5 w-5" />
            </Button>
            <AddAccountDialog 
              open={isAddAccountOpen}
              onOpenChange={setAddAccountOpen}
              accountType={selectedAccountType}
              onAccountAdd={handleAccountAdd} 
            />
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {activeView === 'history' ? (
          <WithdrawalHistory onBack={() => setActiveView("dashboard")} />
        ) : (
          <>
            <div className="text-center bg-primary/10 text-primary font-bold py-2 px-4 rounded-lg">
              AGENT ID - 7293531
            </div>
            <div className="grid gap-4 md:grid-cols-1 md:gap-8 lg:grid-cols-1">
              <Card className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {account ? `${account.accountType} Account Details` : 'Account Details'}
                  </CardTitle>
                  <Landmark className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {account ? (
                    <div className="space-y-4">
                        <div className="text-2xl font-bold">{account.bankName}</div>
                        <Separator />
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                <span>{account.accountHolderName}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Hash className="h-4 w-4" />
                                <span>{`A/C: ${account.accountNumber}`}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Code className="h-4 w-4" />
                                <span>{`IFSC: ${account.ifscCode}`}</span>
                            </li>
                        </ul>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                        <p className="text-muted-foreground">No account added yet.</p>
                        <p className="text-sm text-muted-foreground/80">Click 'Add Account' to get started.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Button variant="outline" onClick={() => setCommissionDialogOpen(true)} className="flex-1 min-w-[200px] transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-purple-500 to-indigo-600 text-white border-0 shadow-lg hover:shadow-xl">
                <Percent className="mr-2 h-4 w-4" /> Commission
              </Button>
              <Button variant="outline" onClick={() => setWithdrawalDialogOpen(true)} className="flex-1 min-w-[200px] transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-green-500 to-teal-600 text-white border-0 shadow-lg hover:shadow-xl">
                <Download className="mr-2 h-4 w-4" /> Withdrawal
              </Button>
              <Button variant="outline" onClick={() => setLiveTransactionOpen(true)} className="flex-1 min-w-[200px] transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-0 shadow-lg hover:shadow-xl">
                <Activity className="mr-2 h-4 w-4" /> Live Transactions
              </Button>
              <Button variant="outline" onClick={() => setActiveView("history")} className="flex-1 min-w-[200px] transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-orange-500 to-red-600 text-white border-0 shadow-lg hover:shadow-xl">
                <History className="mr-2 h-4 w-4" /> Withdrawal History
              </Button>
            </div>
          </>
        )}
      </main>
      <WithdrawalDialog 
        open={isWithdrawalDialogOpen}
        onOpenChange={setWithdrawalDialogOpen}
        onWithdraw={handleWithdrawal}
      />
      <CommissionDialog
        open={isCommissionDialogOpen}
        onOpenChange={setCommissionDialogOpen}
        onWithdrawCommission={handleWithdrawCommission}
        accountType={account?.accountType || null}
      />
       <LiveTransactionDialog
        open={isLiveTransactionOpen}
        onOpenChange={setLiveTransactionOpen}
      />
       <AvailableBalanceDialog
        open={isAvailableBalanceOpen}
        onOpenChange={setAvailableBalanceOpen}
      />
    </div>
  );
}
