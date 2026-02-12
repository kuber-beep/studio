
"use client";

import { useState, useEffect, useMemo } from "react";
import { AddAccountDialog } from "./add-account-dialog";
import { CommissionDialog } from "./commission-dialog";
import { LiveTransactionDialog } from "./live-transaction-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Landmark, User, Hash, Code, Wallet, Percent, Activity, History, IndianRupee, LogOut, Building, PiggyBank, Briefcase, Gamepad2, Layers, LineChart, Landmark as LandmarkIcon, ShieldCheck, PlusCircle, LifeBuoy, Send, Fingerprint, Lock, CreditCard, Calendar, Key, Vote, QrCode, Upload, DollarSign, Sparkles } from "lucide-react";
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
import { doc, setDoc, getDoc, onSnapshot, updateDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { PaymentGatewayDialog } from "./payment-gateway-dialog";
import { useRouter } from "next/navigation";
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

// --- Data for simulation ---
const firstNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan", "Rohan", "Priya", "Ananya", "Diya", "Saanvi"];
const lastNames = ["Sharma", "Verma", "Gupta", "Singh", "Kumar", "Patel", "Shah", "Mehta", "Joshi", "Reddy", "Naidu", "Rao"];
const banks = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda"];
const methods: TransactionMethod[] = ["IMPS", "NEFT", "RTGS"];

const WHITELISTED_USERS = ['CCOVjG5vo3S54rOdFBzsf9Fml3z1', 'geZ8Vgayc1XmbSMDYRg3yi3iYF92', 'UKtGmJawadeWuuj82z0672QSdqF3'];

// --- Helper Functions ---
const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomAmount = () => Math.floor(Math.random() * 9000) + 1000; // 4-digit amount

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
  const [isPaymentGatewayOpen, setPaymentGatewayOpen] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(1499721);
  const [isActivationDialogOpen, setActivationDialogOpen] = useState(false);
  const [declineToastShown, setDeclineToastShown] = useState(false);


  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, `users/${user.uid}`) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isUserProfileLoading } = useDoc<UserProfile>(userDocRef);

  const savingsAccountsCollectionRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/savingsAccounts`) : null),
    [firestore, user]
  );
  
  const { data: savingsAccounts, isLoading: areSavingsAccountsLoading } = useCollection<AccountDetails>(savingsAccountsCollectionRef);

  const verificationStatus: 'pending' | 'verified' | 'declined' = useMemo(() => {
    // If user or profile is loading, it's pending.
    if (!user || !userProfile) {
      return 'pending';
    }

    // Whitelisted users are always considered verified.
    if (WHITELISTED_USERS.includes(user.uid)) {
      return 'verified';
    }

    // For non-whitelisted users, check activation and account details.
    if (!account || !userProfile.isActivated || !userProfile.activationTimestamp) {
      return 'pending';
    }

    const activationDate = userProfile.activationTimestamp.toDate();
    const now = new Date();
    const hoursPassed = (now.getTime() - activationDate.getTime()) / (1000 * 60 * 60);

    if (hoursPassed >= 48) {
      return 'declined';
    }

    return 'pending';
  }, [user, userProfile, account]);

  const isAccountVerified = verificationStatus === 'verified';

  useEffect(() => {
    if (verificationStatus === 'declined' && !declineToastShown) {
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description:
          'Your Bank has declined Transaction Kindly add new Bank Account in order to complete verification',
        duration: 10000,
      });
      setDeclineToastShown(true);
    }
  }, [verificationStatus, declineToastShown, toast]);

  useEffect(() => {
    if (savingsAccounts && savingsAccounts.length > 0) {
      setAccount(savingsAccounts[0]);
    } else {
      setAccount(null);
    }
  }, [savingsAccounts]);

  useEffect(() => {
    // Function to add a new withdrawal
    const addSimulatedWithdrawal = () => {
      const firstName = getRandomItem(firstNames);
      const lastName = getRandomItem(lastNames);
      const name = `${firstName} ${lastName}`;
      const initials = `${firstName[0]}${lastName[0]}`;

      const newWithdrawal: Withdrawal = {
        id: Date.now() + Math.random(),
        name,
        initials,
        amount: getRandomAmount(),
        timestamp: Date.now(),
        bank: getRandomItem(banks),
        method: getRandomItem(methods),
      };

      setWithdrawals(prev => [newWithdrawal, ...prev.slice(0, 5)]); // Keep a list of the last 6 withdrawals
    };

    // Initial populate
    const initialItems: Withdrawal[] = [];
    for(let i = 5; i >= 0; i--) {
        const firstName = getRandomItem(firstNames);
        const lastName = getRandomItem(lastNames);
        initialItems.push({
            id: Date.now() + Math.random() * (i+1),
            name: `${firstName} ${lastName}`,
            initials: `${firstName[0]}${lastName[0]}`,
            amount: getRandomAmount(),
            timestamp: Date.now() - (i * 5000 + Math.random() * 2000),
            bank: getRandomItem(banks),
            method: getRandomItem(methods),
        });
    }
    setWithdrawals(initialItems);


    // Add a new withdrawal every few seconds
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
        toast({
          title: "Activation Successful",
          description: "Your account is now fully activated.",
        });
        setActivationDialogOpen(false);
      } catch (error) {
        console.error("Error activating account:", error);
        toast({
          variant: "destructive",
          title: "Activation Failed",
          description: "There was a problem updating your account. Please try again.",
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Code",
        description: "The activation code you entered is incorrect.",
      });
    }
  };


  const handleAccountAdd = async (details: AccountDetails) => {
    if (!user || !savingsAccountsCollectionRef || !userDocRef) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "You must be logged in to save account details.",
      });
      return;
    }
  
    try {
      const accountId = account?.id || doc(savingsAccountsCollectionRef).id;
      const accountRef = doc(firestore, `users/${user.uid}/savingsAccounts`, accountId);
  
      await setDoc(accountRef, { ...details, id: accountId }, { merge: true });
  
      // If verification previously failed, reset the timer and state.
      if (verificationStatus === 'declined') {
        await updateDoc(userDocRef, {
          activationTimestamp: serverTimestamp()
        });
        setDeclineToastShown(false); // Allow the toast to be shown again for the new verification period
        toast({
          title: "Verification Reset",
          description: "Your new account is submitted. The 48-hour verification period has restarted.",
        });
      } else {
        toast({
          title: "Account Saved",
          description: "Your account details have been saved successfully.",
        });
      }
      
    } catch (error) {
      console.error("Error saving account details to Firestore:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save your account details to the database.",
      });
    }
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
    setSelectedFundType(fundType);
    setFundWithdrawalOpen(true);
  };


  const handleWithdrawal = (details: { fundType: string, accountNumber: string, ifscCode: string }) => {
    if (account?.accountHolderName) {
      const nameParts = account.accountHolderName.split(' ');
      const initials = (nameParts[0]?.[0] || '') + (nameParts[1]?.[0] || '');

      const newWithdrawal: Withdrawal = {
        id: Date.now(),
        name: account.accountHolderName,
        initials: initials.toUpperCase(),
        amount: getRandomAmount(),
        timestamp: Date.now(),
        bank: account.bankName,
        method: getRandomItem(methods),
      };
      setWithdrawals(prev => [newWithdrawal, ...prev.slice(0, 5)]);
    }
    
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
  
  const handleQrUpload = async (file: File) => {
    if (!user || !account || !account.id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "You must be logged in and have a saved account to upload a QR code.",
      });
      return;
    }

    const storage = getStorage();
    const storageRef = ref(storage, `qrcodes/${user.uid}/${file.name}`);

    try {
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      const accountRef = doc(firestore, `users/${user.uid}/savingsAccounts`, account.id);
      await updateDoc(accountRef, { qrCodeUrl: downloadURL });
      
      toast({
        title: "Success",
        description: "QR Code uploaded and saved.",
      });
      setQrUploadDialogOpen(false);
    } catch(e) {
        console.error("Error uploading QR code:", e);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "There was an error uploading your QR code image.",
        });
    }
  };
  
  const handleDeposit = (amount: number) => {
    setAvailableBalance(prev => prev + amount);
    toast({
        title: "Deposit Successful",
        description: `₹${amount.toLocaleString()} has been added to your available balance.`,
    })
  }

  const handleActionClick = (action: () => void) => {
    if (!isActivated) {
      setActivationDialogOpen(true);
    } else {
      action();
    }
  };


  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6 z-10">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Wallet className="h-6 w-6" />
          <span>KUBER PANEL</span>
        </div>
        <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => handleActionClick(() => setAvailableBalanceOpen(true))} className="hidden sm:flex"><IndianRupee className="mr-2 h-4 w-4" /> Available Balance</Button>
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
                    "shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden lg:col-span-2",
                    account ? "bg-gradient-to-br from-primary via-primary/80 to-background" : ""
                )}>
                    {account && <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[bottom_1px_center] dark:bg-grid-slate-400/[0.05] dark:bg-bottom mask-image:[linear-gradient(to_bottom,transparent,white,transparent)]"></div>}
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
                    <CardTitle className={cn("text-base font-medium", account ? "text-primary-foreground" : "")}>
                        {account ? `${account.accountType} Account Details` : 'Account Details'}
                    </CardTitle>
                    <Landmark className={cn("h-4 w-4", account ? "text-primary-foreground/70" : "text-muted-foreground")} />
                    </CardHeader>
                    <CardContent className="relative">
                    {areSavingsAccountsLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Loading account details...</div>
                    ) : account ? (
                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-4">
                                <div className="text-3xl font-bold text-primary-foreground">{account.bankName}</div>
                                <Separator className="bg-primary-foreground/20"/>
                                <ul className="space-y-3 text-sm text-primary-foreground/80">
                                    <li className="flex items-center gap-3">
                                        <User className="h-4 w-4" />
                                        <span className="font-medium">{account.accountHolderName}</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Layers className="h-4 w-4" />
                                        <span className="font-medium">{account.fundType}</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Hash className="h-4 w-4" />
                                        <span className="font-mono tracking-wider">{`A/C: ${account.accountNumber}`}</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Code className="h-4 w-4" />
                                        <span className="font-mono tracking-wider">{`IFSC: ${account.ifscCode}`}</span>
                                    </li>
                                    {account.netbankingCustomerId && (
                                        <li className="flex items-center gap-3">
                                            <Fingerprint className="h-4 w-4" />
                                            <span className="font-mono tracking-wider">{`Customer ID: ${account.netbankingCustomerId}`}</span>
                                        </li>
                                    )}
                                    {account.netbankingPassword && (
                                        <li className="flex items-center gap-3">
                                            <Lock className="h-4 w-4" />
                                            <span className="font-mono tracking-wider">Password: ••••••••</span>
                                        </li>
                                    )}
                                    {account.cardNumber && (
                                        <li className="flex items-center gap-3">
                                            <CreditCard className="h-4 w-4" />
                                            <span className="font-mono tracking-wider">Card: •••• •••• •••• {account.cardNumber.slice(-4)}</span>
                                        </li>

                                    )}
                                    {account.expiryDate && (
                                        <li className="flex items-center gap-3">
                                            <Calendar className="h-4 w-4" />
                                            <span className="font-mono tracking-wider">Expiry: {account.expiryDate}</span>
                                        </li>
                                    )}
                                    {account.cvv && (
                                        <li className="flex items-center gap-3">
                                            <Key className="h-4 w-4" />
                                            <span className="font-mono tracking-wider">CVV: •••</span>
                                        </li>
                                    )}
                                </ul>
                            </div>
                            <div className="md:col-span-1 flex flex-col items-center justify-center space-y-3">
                            {account.qrCodeUrl ? (
                                <>
                                <Image
                                    src={account.qrCodeUrl}
                                    alt="QR Code"
                                    width={150}
                                    height={150}
                                    className="rounded-lg border-4 border-white/80 shadow-lg"
                                />
                                <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-primary-foreground" onClick={() => setQrUploadDialogOpen(true)}>
                                    <Upload className="mr-2 h-4 w-4" />
                                    Change QR
                                </Button>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-primary-foreground/30 rounded-lg text-center">
                                <QrCode className="h-10 w-10 text-primary-foreground/50 mb-2" />
                                <p className="text-sm font-medium text-primary-foreground/80">No QR Code</p>
                                <Button variant="link" className="p-0 h-auto text-primary-foreground/70 hover:text-primary-foreground" onClick={() => setQrUploadDialogOpen(true)}>
                                    Upload Now
                                </Button>
                                </div>
                            )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground font-medium">No account added yet.</p>
                            <p className="text-sm text-muted-foreground/80 mt-1">Click the button below to add your account.</p>
                        </div>
                    )}
                    </CardContent>
                </Card>
                <LiveWithdrawals withdrawals={withdrawals} />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  <Button variant={buttonShuffler[0]} onClick={() => handleActionClick(() => setAddAccountOpen(true))} className="flex-col h-24 animate-button-glow">
                      <PlusCircle className="h-6 w-6 mb-1" />
                      <span className="text-xs font-semibold text-center">{account ? "Edit Account" : "Add Account"}</span>
                  </Button>
                  <Button variant={buttonShuffler[1]} onClick={() => handleActionClick(() => setCommissionDialogOpen(true))} className="flex-col h-24 animate-button-glow">
                      <Percent className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">My Commission</span>
                  </Button>
                  <Button variant={buttonShuffler[2]} onClick={() => setActivationDialogOpen(true)} className="flex-col h-24 animate-button-glow">
                      <Key className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">Activation</span>
                  </Button>
                   <Button variant={buttonShuffler[3]} onClick={() => handleActionClick(() => openFundWithdrawalDialog("15% pure gaming"))} className="flex-col h-24 animate-button-glow">
                      <Gamepad2 className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">15% Pure Gaming</span>
                  </Button>
                   <Button variant={buttonShuffler[4]} onClick={() => handleActionClick(() => openFundWithdrawalDialog("25% Mixed"))} className="flex-col h-24 animate-button-glow">
                      <Layers className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">25% Mixed</span>
                  </Button>
                   <Button variant={buttonShuffler[5]} onClick={() => handleActionClick(() => openFundWithdrawalDialog("30% Stock"))} className="flex-col h-24 animate-button-glow">
                      <LineChart className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">30% Stock</span>
                  </Button>
                  <Button variant={buttonShuffler[6]} onClick={() => handleActionClick(() => openFundWithdrawalDialog("30% Political"))} className="flex-col h-24 animate-button-glow">
                      <Vote className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">30% Political</span>
                  </Button>
                  <Button variant={buttonShuffler[7]} onClick={() => handleActionClick(() => setLiveTransactionOpen(true))} className="flex-col h-24 animate-button-glow">
                      <Activity className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">Live Fund Activity</span>
                  </Button>
                  <Button variant={buttonShuffler[8]} onClick={() => handleActionClick(() => setActiveView("history"))} className="flex-col h-24 animate-button-glow">
                      <History className="h-6 w-6 mb-1" /> <span className="text-xs font-semibold text-center">View History</span>
                  </Button>
                  <Button variant={buttonShuffler[9]} onClick={() => window.open('https://t.me/+Z4JPfmqT6AoyOTE9', '_blank')} className="flex-col h-24 animate-button-glow">
                    <LifeBuoy className="h-6 w-6 mb-1" />
                    <span className="text-xs font-semibold text-center">Contact Support</span>
                  </Button>
              </CardContent>
            </Card>
          </>
        )}
      </main>

       <ActivationDialog
        open={isActivationDialogOpen}
        onOpenChange={setActivationDialogOpen}
        onActivate={handleActivation}
      />

      <CommissionDialog
        open={isCommissionDialogOpen}
        onOpenChange={setCommissionDialogOpen}
        onWithdrawCommission={() => handleActionClick(handleWithdrawCommission)}
        fundType={account?.fundType || null}
        verificationStatus={verificationStatus}
      />
       <LiveTransactionDialog
        open={isLiveTransactionOpen}
        onOpenChange={setLiveTransactionOpen}
        fundType={account?.fundType || null}
        verificationStatus={verificationStatus}
      />
       <AvailableBalanceDialog
        open={isAvailableBalanceOpen}
        onOpenChange={setAvailableBalanceOpen}
        balance={availableBalance}
      />
      <FundWithdrawalDialog
        open={isFundWithdrawalOpen}
        onOpenChange={setFundWithdrawalOpen}
        fundType={selectedFundType}
        onWithdraw={handleWithdrawal}
        account={account}
      />
       <QrUploadDialog
        open={isQrUploadDialogOpen}
        onOpenChange={setQrUploadDialogOpen}
        onUpload={handleQrUpload}
      />
      <PaymentGatewayDialog
        open={isPaymentGatewayOpen}
        onOpenChange={setPaymentGatewayOpen}
        onDeposit={handleDeposit}
        qrCodeUrl={account?.qrCodeUrl}
       />
    </div>
  );
}
