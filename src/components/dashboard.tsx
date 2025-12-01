"use client";

import { useState } from "react";
import { AddAccountDialog } from "./add-account-dialog";
import { WithdrawalDialog } from "./withdrawal-dialog";
import { CommissionDialog } from "./commission-dialog";
import { LiveTransactionDialog } from "./live-transaction-dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Landmark, User, Hash, Code, Wallet, Download, Percent, ChevronDown, PlusCircle, Activity, History } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from "@/components/ui/sidebar";
import { WithdrawalHistory } from "./withdrawal-history";

export type AccountDetails = {
  accountType: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
};

export function Dashboard() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  
  const [isAddAccountOpen, setAddAccountOpen] = useState(false);
  const [isWithdrawalDialogOpen, setWithdrawalDialogOpen] = useState(false);
  const [isCommissionDialogOpen, setCommissionDialogOpen] = useState(false);
  const [isLiveTransactionOpen, setLiveTransactionOpen] = useState(false);
  const [selectedAccountType, setSelectedAccountType] = useState<"Savings" | "Current" | "Corporate" | "">("");
  const [activeView, setActiveView] = useState<"dashboard" | "history">("dashboard");


  const handleAccountAdd = (details: AccountDetails) => {
    setAccount(details);
  };
  
  const openAddAccountDialog = (type: "Savings" | "Current" | "Corporate") => {
    setSelectedAccountType(type);
    setAddAccountOpen(true);
  };

  const handleWithdrawal = (details: { accountNumber: string, ifscCode: string }) => {
    console.log("Withdrawal Details:", details);
    // Here you would typically handle the withdrawal logic
  };

  const handleWithdrawCommission = () => {
    console.log("Withdraw Commission clicked");
    // Here you would handle commission withdrawal logic, maybe open another dialog
    setWithdrawalDialogOpen(true);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col bg-background">
        <Sidebar>
          <SidebarHeader>
             <div className="flex items-center gap-2">
                <Wallet className="h-6 w-6 text-primary" />
                <span className="text-lg font-semibold">Indepay Hub</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setActiveView("history")} isActive={activeView === "history"}>
                  <History />
                  Withdrawal History
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 z-10">
            <SidebarTrigger className="md:hidden" />
            <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6 w-full">
                <a href="#" onClick={(e) => { e.preventDefault(); setActiveView("dashboard"); }} className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary">
                    <Wallet className="h-6 w-6" />
                    <span>Indepay Hub</span>
                </a>
            </nav>
            <div className="flex items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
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
                <div className="flex justify-center gap-4">
                    <Button variant="outline" onClick={() => setCommissionDialogOpen(true)}><Percent className="mr-2 h-4 w-4" /> Commission</Button>
                    <Button variant="outline" onClick={() => setWithdrawalDialogOpen(true)}><Download className="mr-2 h-4 w-4" /> Withdrawal</Button>
                    <Button variant="outline" onClick={() => setLiveTransactionOpen(true)}><Activity className="mr-2 h-4 w-4" /> Live Transactions</Button>
                </div>
              </>
            )}
          </main>
        </SidebarInset>
      </div>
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
    </SidebarProvider>
  );
}
