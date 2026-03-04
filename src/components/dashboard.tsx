
"use client";

import { useState, useEffect, useMemo } from "react";
import { AddAccountDialog } from "./add-account-dialog";
import { CommissionDialog } from "./commission-dialog";
import { LiveTransactionDialog } from "./live-transaction-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Landmark, 
  User, 
  Hash, 
  Code, 
  Percent, 
  Activity, 
  History, 
  IndianRupee, 
  LogOut, 
  ShieldCheck, 
  PlusCircle, 
  LifeBuoy, 
  Fingerprint, 
  Lock, 
  CreditCard, 
  Calendar, 
  Key, 
  Vote, 
  QrCode, 
  Upload, 
  Sparkles, 
  Gamepad2, 
  Layers, 
  LineChart, 
  Wallet 
} from "lucide-react";
import { Button, buttonVariants } from "./ui/button";
import { WithdrawalHistory } from "./withdrawal-history";
import { AvailableBalanceDialog } from "./available-balance-dialog";
import { useAuth, useFirestore, useMemoFirebase } from "@/firebase";
import { useUser } from "@/firebase";
import { FundWithdrawalDialog } from "./fund-withdrawal-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { QrUploadDialog } from "./qr-upload-dialog";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, updateDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { useCollection } from "@/firebase/firestore/use-collection";
import { ActivationDialog } from "./activation-dialog";
import { useDoc } from "@/firebase/firestore/use-doc";
import { verifyActivationCode } from "@/ai/flows/verify-activation-code";
import { LiveWithdrawals, Withdrawal, TransactionMethod } from "./live-withdrawals";

export type AccountDetails = {
  id?: string;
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
  qrCodeUrl?: string;
};

type UserProfile = {
  id: string;
  email: string;
  isActivated: boolean;
  activationTimestamp?: Timestamp;
};

const initialButtonVariants: (keyof typeof buttonVariants.variants.variant)[] = [
  "success",
  "warning",
  "info",
  "special1",
  "special2",
  "special3",
  "destructive",
  "default",
  "special4",
  "secondary",
];

const firstNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan", "Rohan", "Priya", "Ananya", "Diya", "Saanvi"];
const lastNames = ["Sharma", "Verma", "Gupta", "Singh", "Kumar", "Patel", "Shah", "Mehta", "Joshi", "Reddy", "Naidu", "Rao"];
const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const methods: TransactionMethod[] = ["IMPS", "NEFT"];

const WHITELISTED_USERS = ['CCOVjG5vo3S54rOdFBzsf9Fml3z1', 'geZ8Vgayc1XmbSMDYRg3yi3iYF92', 'UKtGmJawadeWuuj82z0672QSdqF3'];

const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomAmount = () => Math.floor(Math.random() * 9000) + 1000;
const generate12DigitId = () => Math.floor(100000000000 + Math.random() * 900000000000);

export function Dashboard() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  
  const [isAddAccountOpen, setAddAccountOpen] = useState(false);
  const [isCommissionDialogOpen, setCommissionDialogOpen] = useState(false);
  const [isLiveTransactionOpen, setLiveTransactionOpen] = useState(false);
  const [isAvailableBalanceOpen, setAvailableBalanceOpen] = useState(false);
  const [activeView, setActiveView] = useState<"dashboard" | "history">("dashboard");
  const [isFundWithdrawalOpen, setFundWithdrawalOpen] = useState(false);
  const [selectedFundType, setSelectedFundType] = useState("");
  const [buttonShuffler, setButtonShuffler] = useState(initialButtonVariants);
  const [isQrUploadDialogOpen, setQrUploadDialogOpen] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(1499721);
  const [isActivationDialogOpen, setActivationDialogOpen] = useState(false);
  const [declineToastShown, setDeclineToastShown] = useState(false);

  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, `users/${user.uid}`) : null),
    [firestore, user]
  );
  const { data: userProfile } = useDoc<UserProfile>(userDocRef);

  const savingsAccountsCollectionRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/savingsAccounts`) : null),
    [firestore, user]
  );
  const { data: savingsAccounts, isLoading: areSavingsAccountsLoading } = useCollection<AccountDetails>(savingsAccountsCollectionRef);

  const verificationStatus: 'pending' | 'verified' | 'declined' = useMemo(() => {
    if (!user || !userProfile) return 'pending';
    if (WHITELISTED_USERS.includes(user.uid)) return 'verified';
    if (!account || !userProfile.isActivated || !userProfile.activationTimestamp) return 'pending';

    try {
      const activationDate = userProfile.activationTimestamp.toDate();
      const now = new Date();
      const hoursPassed = (now.getTime() - activationDate.getTime()) / (1000 * 60 * 60);
      return hoursPassed >= 48 ? 'declined' : 'pending';
    } catch (e) {
      return 'pending';
    }
  }, [user, userProfile, account]);

  useEffect(() => {
    if (verificationStatus === 'declined' && !declineToastShown) {
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description: 'Your Bank has declined Transaction Kindly add new Bank Account in order to complete verification',
        duration: 10000,
      });
      setDeclineToastShown(true);
    }
  }, [verificationStatus, declineToastShown, toast]);

  useEffect(() => {
    if (savingsAccounts && savingsAccounts.length > 0) setAccount(savingsAccounts[0]);
    else setAccount(null);
  }, [savingsAccounts]);

  useEffect(() => {
    const addSimulatedWithdrawal = () => {
      const firstName = getRandomItem(firstNames);
      const lastName = getRandomItem(lastNames);
      const newWithdrawal: Withdrawal = {
        id: generate12DigitId(),
        name: `${firstName} ${lastName}`,
        initials: `${firstName[0]}${lastName[0]}`,
        amount: getRandomAmount(),
        timestamp: Date.now(),
        bank: getRandomItem(banks),
        method: getRandomItem(methods),
      };
      setWithdrawals(prev => [newWithdrawal, ...prev.slice(0, 5)]);
    };

    const initialItems: Withdrawal[] = [];
    for(let i = 5; i >= 0; i--) {
        const firstName = getRandomItem(firstNames);
        const lastName = getRandomItem(lastNames);
        initialItems.push({
            id: generate12DigitId(),
            name: `${firstName} ${lastName}`,
            initials: `${firstName[0]}${lastName[0]}`,
            amount: getRandomAmount(),
            timestamp: Date.now() - (i * 5000 + Math.random() * 2000),
            bank: getRandomItem(banks),
            method: getRandomItem(methods),
        });
    }
    setWithdrawals(initialItems);
    const interval = setInterval(addSimulatedWithdrawal, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const shuffleInterval = setInterval(() => {
      setButtonShuffler(shuffler => {
        const newShuffler = [...shuffler];
        for (let i = newShuffler.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [newShuffler[i], newShuffler[j]] = [newShuffler[j], newShuffler[i]];
        }
        return newShuffler;
      });
    }, 2000);
    return () => clearInterval(shuffleInterval);
  }, []);

  const isActivated = userProfile?.isActivated ?? false;

  const handleActivation = async (code: string) => {
    if (!userDocRef) return;
    const isValid = await verifyActivationCode(code);
    if (isValid) {
      try {
        await updateDoc(userDocRef, { 
          isActivated: true,
          activationTimestamp: serverTimestamp() 
        });
        toast({ title: "Activation Successful", description: "Your account is now fully activated." });
        setActivationDialogOpen(false);
      } catch (error) {
        toast({ variant: "destructive", title: "Activation Failed", description: "Problem updating account." });
      }
    } else {
      toast({ variant: "destructive", title: "Invalid Code", description: "Incorrect activation code." });
    }
  };

  const handleAccountAdd = async (details: AccountDetails) => {
    if (!user || !savingsAccountsCollectionRef || !userDocRef) return;
    try {
      const accountId = account?.id || doc(savingsAccountsCollectionRef).id;
      const accountRef = doc(firestore, `users/${user.uid}/savingsAccounts`, accountId);
      await setDoc(accountRef, { ...details, id: accountId }, { merge: true });
      if (verificationStatus === 'declined') {
        await updateDoc(userDocRef, { activationTimestamp: serverTimestamp() });
        setDeclineToastShown(false);
      }
      toast({ title: "Account Saved", description: "Details updated successfully." });
    } catch (error) {
      toast({ variant: "destructive", title: "Save Failed", description: "Could not save details." });
    }
  };
  
  const openFundWithdrawalDialog = (fundType: string) => {
    if (!account) {
      toast({ variant: "destructive", title: "No Account Added", description: "Add a bank account first." });
      return;
    }
    setSelectedFundType(fundType);
    setFundWithdrawalOpen(true);
  };

  const handleWithdrawal = (details: { fundType: string, accountNumber: string, ifscCode: string }) => {
    if (account?.accountHolderName) {
      const nameParts = account.accountHolderName.split(' ');
      const initials = (nameParts[0]?.[0] || '') + (nameParts[1]?.[0] || '');
      const newWithdrawal: Withdrawal = {
        id: generate12DigitId(),
        name: account.accountHolderName,
        initials: initials.toUpperCase(),
        amount: getRandomAmount(),
        timestamp: Date.now(),
        bank: account.bankName,
        method: getRandomItem(methods),
      };
      setWithdrawals(prev => [newWithdrawal, ...prev.slice(0, 5)]);
    }
    toast({ title: "Withdrawal Submitted", description: `Request for ${details.fundType} submitted.` });
  };

  const handleSignOut = () => auth?.signOut();
  
  const handleQrUpload = async (file: File) => {
    if (!user || !account?.id) return;
    const storage = getStorage();
    const storageRef = ref(storage, `qrcodes/${user.uid}/${file.name}`);
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      const accountRef = doc(firestore, `users/${user.uid}/savingsAccounts`, account.id);
      await updateDoc(accountRef, { qrCodeUrl: downloadURL });
      toast({ title: "Success", description: "QR Code uploaded." });
      setQrUploadDialogOpen(false);
    } catch(e) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Error uploading QR code." });
    }
  };
  
  const handleActionClick = (action: () => void) => {
    if (!isActivated) setActivationDialogOpen(true);
    else action();
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6 z-10">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Wallet className="h-6 w-6 text-primary" />
          <span>KUBER PANEL</span>
        </div>
        <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => handleActionClick(() => setAvailableBalanceOpen(true))} className="hidden sm:flex"><IndianRupee className="mr-2 h-4 w-4" /> Available Balance</Button>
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
            {!isActivated ? (
                <Card className="bg-yellow-500/10 border-yellow-500/50">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <Sparkles className="h-6 w-6 text-yellow-400"/>
                            <CardTitle className="text-yellow-200">Activate Your Account</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-yellow-300/80 mb-4">You need to activate your account to access all features.</p>
                        <Button variant="warning" onClick={() => setActivationDialogOpen(true)}>
                            Activate Now
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <Card className="bg-green-500/10 border-green-500/50 overflow-hidden">
                    <CardHeader className="flex flex-row items-center space-y-0 p-4">
                        <ShieldCheck className="h-6 w-6 text-green-400 mr-3"/>
                        <div className="flex-1 overflow-hidden">
                            <div className="text-marquee font-semibold text-base">
                                <span className="mr-8">Welcome to kuber panel account has been activated successfully</span>
                                <span className="mr-8">&bull;</span>
                                <span className="mr-8">欢迎来到kuber panel您的帐户已成功激活</span>
                            </div>
                        </div>
                    </CardHeader>
                </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
                <Card className={cn(
                    "shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden lg:col-span-2 w-full",
                    account ? "bg-gradient-to-br from-primary via-primary/80 to-background" : ""
                )}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
                        <CardTitle className={cn("text-base font-medium", account ? "text-primary-foreground" : "")}>
                            {account ? `${account.accountType} Account Details` : 'Account Details'}
                        </CardTitle>
                        <Landmark className={cn("h-4 w-4", account ? "text-primary-foreground/70" : "text-muted-foreground")} />
                    </CardHeader>
                    <CardContent className="relative">
                    {areSavingsAccountsLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Loading...</div>
                    ) : account ? (
                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-4">
                                <div className="text-2xl sm:text-3xl font-bold text-primary-foreground truncate">{account.bankName}</div>
                                <Separator className="bg-primary-foreground/20"/>
                                <ul className="space-y-3 text-xs sm:text-sm text-primary-foreground/80">
                                    <li className="flex items-center gap-3"><User className="h-4 w-4 shrink-0" /> <span className="truncate">{account.accountHolderName}</span></li>
                                    <li className="flex items-center gap-3"><Layers className="h-4 w-4 shrink-0" /> <span className="truncate">{account.fundType}</span></li>
                                    <li className="flex items-center gap-3"><Hash className="h-4 w-4 shrink-0" /> <span className="font-mono tracking-wider truncate">{`A/C: ${account.accountNumber}`}</span></li>
                                    <li className="flex items-center gap-3"><Code className="h-4 w-4 shrink-0" /> <span className="font-mono tracking-wider uppercase truncate">{`IFSC: ${account.ifscCode}`}</span></li>
                                </ul>
                            </div>
                            <div className="md:col-span-1 flex flex-col items-center justify-center space-y-3">
                            {account.qrCodeUrl ? (
                                <>
                                <div className="relative w-[120px] h-[120px]">
                                  <Image src={account.qrCodeUrl} alt="QR" fill className="rounded-lg border-2 border-white/80 shadow-lg object-cover" unoptimized />
                                </div>
                                <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-primary-foreground h-auto p-1" onClick={() => setQrUploadDialogOpen(true)}>
                                    <Upload className="mr-1 h-3 w-3" /> Change
                                </Button>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-primary-foreground/30 rounded-lg text-center">
                                    <QrCode className="h-8 w-8 text-primary-foreground/50 mb-1" />
                                    <Button variant="link" className="p-0 h-auto text-primary-foreground/70 text-xs" onClick={() => setQrUploadDialogOpen(true)}>Upload QR</Button>
                                </div>
                            )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-6"><p className="text-muted-foreground text-sm">No account added yet.</p></div>
                    )}
                    </CardContent>
                </Card>
                <LiveWithdrawals withdrawals={withdrawals} />
            </div>
            
            <Card className="w-full">
              <CardHeader className="p-4 sm:p-6"><CardTitle>Actions</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 p-4 sm:p-6">
                  {[
                    { label: account ? "Edit Account" : "Add Account", icon: PlusCircle, action: () => setAddAccountOpen(true) },
                    { label: "My Commission", icon: Percent, action: () => setCommissionDialogOpen(true) },
                    { label: "Activation", icon: Key, action: () => setActivationDialogOpen(true) },
                    { label: "15% Pure Gaming", icon: Gamepad2, action: () => openFundWithdrawalDialog("15% pure gaming") },
                    { label: "25% Mixed", icon: Layers, action: () => openFundWithdrawalDialog("25% Mixed") },
                    { label: "30% Stock", icon: LineChart, action: () => openFundWithdrawalDialog("30% Stock") },
                    { label: "30% Political", icon: Vote, action: () => openFundWithdrawalDialog("30% Political") },
                    { label: "Live Activity", icon: Activity, action: () => setLiveTransactionOpen(true) },
                    { label: "View History", icon: History, action: () => setActiveView("history") },
                    { label: "Support", icon: LifeBuoy, action: () => window.open('https://t.me/+Z4JPfmqT6AoyOTE9', '_blank') },
                  ].map((btn, i) => (
                    <Button key={i} variant={buttonShuffler[i % buttonShuffler.length]} onClick={() => handleActionClick(btn.action)} className="flex-col h-20 sm:h-24 animate-button-glow p-2">
                        <btn.icon className="h-5 w-5 sm:h-6 sm:w-6 mb-1" />
                        <span className="text-[10px] sm:text-xs font-semibold text-center leading-tight">{btn.label}</span>
                    </Button>
                  ))}
              </CardContent>
            </Card>
          </>
        )}
      </main>

       <ActivationDialog open={isActivationDialogOpen} onOpenChange={setActivationDialogOpen} onActivate={handleActivation} />
       <CommissionDialog open={isCommissionDialogOpen} onOpenChange={setCommissionDialogOpen} onWithdrawCommission={() => {}} fundType={account?.fundType || null} verificationStatus={verificationStatus} />
       <LiveTransactionDialog open={isLiveTransactionOpen} onOpenChange={setLiveTransactionOpen} fundType={account?.fundType || null} verificationStatus={verificationStatus} />
       <AvailableBalanceDialog open={isAvailableBalanceOpen} onOpenChange={setAvailableBalanceOpen} balance={availableBalance} />
       <FundWithdrawalDialog open={isFundWithdrawalOpen} onOpenChange={setFundWithdrawalOpen} fundType={selectedFundType} onWithdraw={handleWithdrawal} account={account} />
       <QrUploadDialog open={isQrUploadDialogOpen} onOpenChange={setQrUploadDialogOpen} onUpload={handleQrUpload} />
    </div>
  );
}
