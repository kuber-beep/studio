
"use client";

import { useState } from "react";
import { AddAccountDialog } from "./add-account-dialog";
import { CommissionDialog } from "./commission-dialog";
import { LiveTransactionDialog } from "./live-transaction-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Landmark, User, Hash, Code, Wallet, Percent, Activity, History, IndianRupee, LogOut, Building, PiggyBank, Briefcase, QrCode, Gamepad2, Layers, LineChart, Landmark as LandmarkIcon, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { WithdrawalHistory } from "./withdrawal-history";
import { AvailableBalanceDialog } from "./available-balance-dialog";
import { useAuth } from "@/firebase";
import { useUser } from "@/firebase";
import Image from 'next/image';
import { FundWithdrawalDialog } from "./fund-withdrawal-dialog";
import { QrUploadDialog } from "./qr-upload-dialog";

export type AccountDetails = {
  accountType: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
};

export function Dashboard() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  
  const [isAddAccountOpen, setAddAccountOpen] = useState(false);
  const [isCommissionDialogOpen, setCommissionDialogOpen] = useState(false);
  const [isLiveTransactionOpen, setLiveTransactionOpen] = useState(false);
  const [isAvailableBalanceOpen, setAvailableBalanceOpen] = useState(false);
  const [isQrUploadOpen, setQrUploadOpen] = useState(false);
  const [selectedAccountType, setSelectedAccountType] = useState<"Savings" | "Current" | "Corporate" | "">("");
  const [activeView, setActiveView] = useState<"dashboard" | "history">("dashboard");
  const [isFundWithdrawalOpen, setFundWithdrawalOpen] = useState(false);
  const [selectedFundType, setSelectedFundType] = useState("");

  const auth = useAuth();
  const { user } = useUser();


  const handleAccountAdd = (details: AccountDetails) => {
    setAccount(details);
  };
  
  const openAddAccountDialog = (type: "Savings" | "Current" | "Corporate") => {
    setSelectedAccountType(type);
    setAddAccountOpen(true);
  };
  
  const openFundWithdrawalDialog = (fundType: string) => {
    setSelectedFundType(fundType);
    setFundWithdrawalOpen(true);
  };


  const handleWithdrawal = (details: { fundType: string, accountNumber: string, ifscCode: string }) => {
    console.log("Withdrawal Details:", details);
    // Here you would typically handle the withdrawal logic
  };

  const handleWithdrawCommission = () => {
    console.log("Withdraw Commission clicked");
    // Here you would handle commission withdrawal logic, maybe open another dialog
     if (account) {
      openFundWithdrawalDialog("Commission");
    }
  };

  const handleSignOut = () => {
    if (auth) {
      auth.signOut();
    }
  };
  
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/20">
      <header className="sticky top-0 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 z-10">
        <div className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Wallet className="h-6 w-6" />
          <span>Indepay Hub</span>
        </div>
        <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setAvailableBalanceOpen(true)} className="hidden sm:flex"><IndianRupee className="mr-2 h-4 w-4" /> Available Balance</Button>
             <div className="text-sm font-semibold text-foreground hidden sm:block">
              {user?.isAnonymous ? "Guest" : user?.email}
            </div>
            <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign Out">
              <LogOut className="h-5 w-5" />
            </Button>
            <AddAccountDialog 
              open={isAddAccountOpen}
              onOpenChange={setAddAccountOpen}
              accountType={selectedAccountType}
              onAccountAdd={handleAccountAdd} 
              existingAccount={account}
            />
             <QrUploadDialog 
              open={isQrUploadOpen}
              onOpenChange={setQrUploadOpen}
              onQrCodeUpload={setQrCodeUrl}
              existingQrCodeUrl={qrCodeUrl}
            />
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {activeView === 'history' ? (
          <WithdrawalHistory onBack={() => setActiveView("dashboard")} />
        ) : (
          <>
            <div className="text-center bg-primary/10 text-primary font-bold py-2 px-4 rounded-lg shadow-inner">
              AGENT ID - 7293531
            </div>
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-2">
              <Card className="shadow-lg hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-background to-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-medium">
                    {account ? `${account.accountType} Account Details` : 'Account Details'}
                  </CardTitle>
                  <Landmark className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {account ? (
                    <div className="space-y-4">
                        <div className="text-3xl font-bold text-primary">{account.bankName}</div>
                        <Separator />
                        <ul className="space-y-3 text-sm text-foreground">
                            <li className="flex items-center gap-3">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">{account.accountHolderName}</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Hash className="h-4 w-4 text-muted-foreground" />
                                <span className="font-mono tracking-wider">{`A/C: ${account.accountNumber}`}</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Code className="h-4 w-4 text-muted-foreground" />
                                <span className="font-mono tracking-wider">{`IFSC: ${account.ifscCode}`}</span>
                            </li>
                        </ul>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                        <p className="text-muted-foreground font-medium">No account added yet.</p>
                        <p className="text-sm text-muted-foreground/80 mt-1">Select an account type below to get started.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-lg hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-background to-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-medium">
                    Payment Gateway
                  </CardTitle>
                  <QrCode className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="flex items-center justify-center h-full">
                  {qrCodeUrl ? (
                    <div className="p-4 border-2 border-dashed rounded-lg">
                      <Image
                        src={qrCodeUrl}
                        alt="Uploaded QR Code"
                        width={200}
                        height={200}
                        className="rounded-md"
                      />
                    </div>
                  ) : (
                    <div className="text-center">
                        <Button variant="outline" onClick={() => setQrUploadOpen(true)}>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload QR Code
                        </Button>
                        <p className="text-xs text-muted-foreground mt-2">
                           Upload a QR code to receive payments.
                        </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-8 gap-4">
                  <Button variant="outline" onClick={() => openAddAccountDialog("Savings")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0 shadow-lg hover:shadow-xl">
                      <PiggyBank className="h-6 w-6" />
                      <span className="text-xs font-semibold text-center">Savings Account</span>
                  </Button>
                  <Button variant="outline" onClick={() => openAddAccountDialog("Current")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg hover:shadow-xl">
                      <Building className="h-6 w-6" />
                      <span className="text-xs font-semibold text-center">Current Account</span>
                  </Button>
                  <Button variant="outline" onClick={() => openAddAccountDialog("Corporate")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-lime-500 to-green-500 text-white border-0 shadow-lg hover:shadow-xl">
                      <Briefcase className="h-6 w-6" />
                      <span className="text-xs font-semibold text-center">Corporate Account</span>
                  </Button>
                  <Button variant="outline" onClick={() => setCommissionDialogOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-purple-500 to-indigo-600 text-white border-0 shadow-lg hover:shadow-xl">
                      <Percent className="h-6 w-6" /> <span className="text-xs font-semibold text-center">My Commission</span>
                  </Button>
                   <Button variant="outline" onClick={() => openFundWithdrawalDialog("15% pure gaming")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-red-500 to-red-700 text-white border-0 shadow-lg hover:shadow-xl">
                      <Gamepad2 className="h-6 w-6" /> <span className="text-xs font-semibold text-center">15% Pure Gaming</span>
                  </Button>
                   <Button variant="outline" onClick={() => openFundWithdrawalDialog("25% Mixed")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-cyan-500 to-blue-700 text-white border-0 shadow-lg hover:shadow-xl">
                      <Layers className="h-6 w-6" /> <span className="text-xs font-semibold text-center">25% Mixed</span>
                  </Button>
                   <Button variant="outline" onClick={() => openFundWithdrawalDialog("30% Stock")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-green-500 to-teal-700 text-white border-0 shadow-lg hover:shadow-xl">
                      <LineChart className="h-6 w-6" /> <span className="text-xs font-semibold text-center">30% Stock</span>
                  </Button>
                   <Button variant="outline" onClick={() => openFundWithdrawalDialog("30% Political")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-yellow-500 to-amber-700 text-white border-0 shadow-lg hover:shadow-xl">
                      <LandmarkIcon className="h-6 w-6" /> <span className="text-xs font-semibold text-center">30% Political</span>
                  </Button>
                  <Button variant="outline" onClick={() => setLiveTransactionOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-0 shadow-lg hover:shadow-xl">
                      <Activity className="h-6 w-6" /> <span className="text-xs font-semibold text-center">Live Transactions</span>
                  </Button>
                  <Button variant="outline" onClick={() => setActiveView("history")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-orange-500 to-red-600 text-white border-0 shadow-lg hover:shadow-xl">
                      <History className="h-6 w-6" /> <span className="text-xs font-semibold text-center">View History</span>
                  </Button>
              </CardContent>
            </Card>
          </>
        )}
      </main>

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
      <FundWithdrawalDialog
        open={isFundWithdrawalOpen}
        onOpenChange={setFundWithdrawalOpen}
        fundType={selectedFundType}
        onWithdraw={handleWithdrawal}
      />
    </div>
  );
}
