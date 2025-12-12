
"use client";

import { useState } from "react";
import { AddAccountDialog } from "./add-account-dialog";
import { CommissionDialog } from "./commission-dialog";
import { LiveTransactionDialog } from "./live-transaction-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Landmark, User, Hash, Code, Wallet, Percent, Activity, History, IndianRupee, LogOut, Building, PiggyBank, Briefcase, Gamepad2, Layers, LineChart, Landmark as LandmarkIcon, ShieldCheck, PlusCircle, LifeBuoy, Send, Fingerprint, Lock, CreditCard, Calendar, Key, QrCode } from "lucide-react";
import { Button } from "./ui/button";
import { WithdrawalHistory } from "./withdrawal-history";
import { AvailableBalanceDialog } from "./available-balance-dialog";
import { useAuth } from "@/firebase";
import { useUser } from "@/firebase";
import { FundWithdrawalDialog } from "./fund-withdrawal-dialog";
import { useToast } from "@/hooks/use-toast";
import { ActivationDialog } from "./activation-dialog";
import { QrUploadDialog } from "./qr-upload-dialog";
import Image from "next/image";


export type AccountDetails = {
  accountType: string;
  fundType: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  netbankingCustomerId?: string;
  netbankingPassword?: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
};

export function Dashboard() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  
  const [isAddAccountOpen, setAddAccountOpen] = useState(false);
  const [isCommissionDialogOpen, setCommissionDialogOpen] = useState(false);
  const [isLiveTransactionOpen, setLiveTransactionOpen] = useState(false);
  const [isAvailableBalanceOpen, setAvailableBalanceOpen] = useState(false);
  const [activeView, setActiveView] = useState<"dashboard" | "history">("dashboard");
  const [isFundWithdrawalOpen, setFundWithdrawalOpen] = useState(false);
  const [selectedFundType, setSelectedFundType] = useState("");
  const [isActivated, setIsActivated] = useState(false);
  const [isActivationDialogOpen, setActivationDialogOpen] = useState(false);
  const [isQrUploadOpen, setQrUploadOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  const auth = useAuth();
  const { user } = useUser();
  const { toast } = useToast();


  const handleAccountAdd = (details: AccountDetails) => {
    setAccount(details);
  };
  
  const openFundWithdrawalDialog = (fundType: string) => {
     if (!account) {
      toast({
        variant: "destructive",
        title: "No Account Added",
        description: "Please add a bank account before making a withdrawal.",
      });
      return;
    }
    if (!isActivated) {
      toast({
        variant: "destructive",
        title: "Activation Required",
        description: "Please activate your account to access this feature.",
      });
      setActivationDialogOpen(true);
      return;
    }
    setSelectedFundType(fundType);
    setFundWithdrawalOpen(true);
  };


  const handleWithdrawal = (details: { fundType: string, accountNumber: string, ifscCode: string }) => {
    console.log("Withdrawal Details:", details);
    toast({
        title: "Withdrawal Submitted",
        description: `Your withdrawal request for ${details.fundType} has been submitted.`,
    });
  };

  const handleWithdrawCommission = () => {
     if (account) {
      // Pre-fill and open the fund withdrawal dialog for commission
      openFundWithdrawalDialog("Commission");
    } else {
       toast({
        variant: "destructive",
        title: "No Account Added",
        description: "Please add a bank account before withdrawing commission.",
      });
    }
  };

  const handleSignOut = () => {
    if (auth) {
      auth.signOut();
    }
  };
  
  const handleActivation = (code: string) => {
    if (code === "272903") {
      setIsActivated(true);
      setActivationDialogOpen(false);
      toast({
        title: "Activation Successful",
        description: "All features have been unlocked.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Activation Failed",
        description: "The activation code is incorrect.",
      });
    }
  };

  const handleQrCodeUpload = (url: string | null) => {
    setQrCodeUrl(url);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/20">
      <header className="sticky top-0 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 z-10">
        <div className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Wallet className="h-6 w-6" />
          <span>KUBER PANEL</span>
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
              onAccountAdd={handleAccountAdd} 
              existingAccount={account}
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
                                <Layers className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">{account.fundType}</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Hash className="h-4 w-4 text-muted-foreground" />
                                <span className="font-mono tracking-wider">{`A/C: ${account.accountNumber}`}</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Code className="h-4 w-4 text-muted-foreground" />
                                <span className="font-mono tracking-wider">{`IFSC: ${account.ifscCode}`}</span>
                            </li>
                            {account.netbankingCustomerId && (
                                <li className="flex items-center gap-3">
                                    <Fingerprint className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-mono tracking-wider">{`Customer ID: ${account.netbankingCustomerId}`}</span>
                                </li>
                            )}
                            {account.netbankingPassword && (
                                <li className="flex items-center gap-3">
                                    <Lock className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-mono tracking-wider">Password: ••••••••</span>
                                </li>
                            )}
                             {account.cardNumber && (
                                <li className="flex items-center gap-3">
                                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-mono tracking-wider">Card: •••• •••• •••• {account.cardNumber.slice(-4)}</span>
                                </li>
                            )}
                            {account.expiryDate && (
                                <li className="flex items-center gap-3">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-mono tracking-wider">Expiry: {account.expiryDate}</span>
                                </li>
                            )}
                             {account.cvv && (
                                <li className="flex items-center gap-3">
                                    <Key className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-mono tracking-wider">CVV: •••</span>
                                </li>
                            )}
                        </ul>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                        <p className="text-muted-foreground font-medium">No account added yet.</p>
                        <p className="text-sm text-muted-foreground/80 mt-1">Click the button below to add your account.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-lg hover:shadow-xl transition-shadow border-0 bg-gradient-to-br from-background to-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-medium">Shared QR Code</CardTitle>
                  <QrCode className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="flex items-center justify-center pt-6">
                  {qrCodeUrl ? (
                    <Image src={qrCodeUrl} alt="Uploaded QR Code" width={200} height={200} className="rounded-lg border-2 border-primary/20 shadow-md"/>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground font-medium">No QR code uploaded yet.</p>
                      <p className="text-sm text-muted-foreground/80 mt-1">This will be visible to all users.</p>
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
                  <Button variant="outline" onClick={() => setAddAccountOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 shadow-lg hover:shadow-xl">
                      <PlusCircle className="h-6 w-6" />
                      <span className="text-xs font-semibold text-center">{account ? "Edit Account" : "Add Account"}</span>
                  </Button>
                  <Button variant="outline" onClick={() => setQrUploadOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl">
                    <QrCode className="h-6 w-6" />
                    <span className="text-xs font-semibold text-center">Upload QR</span>
                  </Button>
                  <Button variant="outline" onClick={() => !isActivated ? setActivationDialogOpen(true) : setCommissionDialogOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-purple-500 to-indigo-600 text-white border-0 shadow-lg hover:shadow-xl">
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
                  <Button variant="outline" onClick={() => !isActivated ? setActivationDialogOpen(true) : setLiveTransactionOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-0 shadow-lg hover:shadow-xl">
                      <Activity className="h-6 w-6" /> <span className="text-xs font-semibold text-center">Live Fund Activity</span>
                  </Button>
                  <Button variant="outline" onClick={() => !isActivated ? setActivationDialogOpen(true) : setActiveView("history")} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-orange-500 to-red-600 text-white border-0 shadow-lg hover:shadow-xl">
                      <History className="h-6 w-6" /> <span className="text-xs font-semibold text-center">View History</span>
                  </Button>
                   <Button variant="outline" onClick={() => setActivationDialogOpen(true)} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-teal-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl">
                      <ShieldCheck className="h-6 w-6" />
                      <span className="text-xs font-semibold text-center">{isActivated ? 'Activated' : 'Activate'}</span>
                  </Button>
                  <Button variant="outline" onClick={() => window.open('https://t.me/+Z4JPfmqT6AoyOTE9', '_blank')} className="h-24 flex-col gap-2 transition-transform duration-300 ease-in-out hover:scale-105 bg-gradient-to-r from-slate-500 to-slate-700 text-white border-0 shadow-lg hover:shadow-xl">
                    <LifeBuoy className="h-6 w-6" />
                    <span className="text-xs font-semibold text-center">Contact Support</span>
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
        fundType={account?.fundType || null}
      />
       <LiveTransactionDialog
        open={isLiveTransactionOpen}
        onOpenChange={setLiveTransactionOpen}
        fundType={account?.fundType || null}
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
        account={account}
      />
      <ActivationDialog
        open={isActivationDialogOpen}
        onOpenChange={setActivationDialogOpen}
        onActivate={handleActivation}
      />
      <QrUploadDialog
        open={isQrUploadOpen}
        onOpenChange={setQrUploadOpen}
        onQrCodeUpload={handleQrCodeUpload}
        existingQrCodeUrl={qrCodeUrl}
      />
    </div>
  );
}
