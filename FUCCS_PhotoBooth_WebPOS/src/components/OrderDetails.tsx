import { useState } from "react";
import QRCode from "react-qr-code";
import { PhotoSession, PaymentMethod } from "../types";
import { updateOrderStatus, triggerPrinting } from "../services/photoSessionService";
import { QuantitySelector } from "./QuantitySelector";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Banknote, QrCode, Printer, XCircle, Smartphone, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

interface OrderDetailsProps {
  session: PhotoSession;
  onUpdate: (session: PhotoSession) => void;
}

export function OrderDetails({ session, onUpdate }: OrderDetailsProps) {
  const [quantity, setQuantity] = useState(session.quantity || 1);
  const [showQr, setShowQr] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const [isProcessing, setIsProcessing] = useState(false); // Added to disable buttons while calling API

  const basePrice = session.basePrice || (session.amount ? parseFloat(session.amount as string) : 0) || 0;
  const subtotal = basePrice * quantity;
  const grandTotal = subtotal;

  const handlePayAndPrint = async () => {
    if (!paymentMethod) return;
    setIsProcessing(true);

    try {
      // --- STEP 1: Update Database to PAID ---
      // We pass the raw ID (e.g., 123) and the mapped payment method
      console.log("Processing Payment...", paymentMethod);
      const payResult = await updateOrderStatus(session.id, "paid", paymentMethod);

      if (!payResult.success) {
        throw new Error(payResult.error || "Payment update failed");
      }

      // Update Local UI immediately
      onUpdate({ ...session, status: "paid", quantity });

      // --- STEP 2: Trigger the Physical Print ---
      console.log("Triggering Printer...");
      triggerPrinting(session.id, session.photo_url || "");

      // Update Local UI to 'Printing' immediately so user sees feedback
      onUpdate({ ...session, status: "printing", quantity });
      setPaymentMethod(null);

      // --- STEP 3: Simulate the Wait Time (Hardware Latency) ---
      setTimeout(async () => {

        // Update Database to COMPLETED (Session finished)
        try {
          await updateOrderStatus(session.id, "completed");
        } catch (e) {
          console.error("Failed to mark as completed in DB, but UI will proceed", e);
        }

        // Update Local UI and finish
        onUpdate({ ...session, status: "completed", quantity });
        setIsProcessing(false);

      }, 15000); // 15 seconds wait for printer

    } catch (error) {
      console.error("Transaction failed", error);
      alert("Error processing order: " + (error instanceof Error ? error.message : "Unknown error"));
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    setQuantity(1);
    setPaymentMethod(null);
    setShowQr(false);
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-8 max-w-4xl mx-auto">
        {/* --- Section A: Photo Preview --- */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-zinc-800">Order Details</h2>
            <span className="text-zinc-400">•</span>
            <span className="text-teal-600 tracking-wide">
              {session.sessionId || `ORD-${session.id}`}
            </span>
          </div>
        </div>

        <div className="mb-6 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
          <ImageWithFallback
            src={session.photoPreview || session.photo_url || ""}
            alt={session.sessionId || `ORD-${session.id}`}
            className="w-full h-auto object-cover"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 bg-zinc-50 rounded-lg p-5 border border-zinc-200">
          <div>
            <p className="text-zinc-600 mb-1">Layout Name</p>
            <p className="text-zinc-900">{session.layout_name || "N/A"}</p>
          </div>
          <div>
            <p className="text-zinc-600 mb-1">Photo File</p>
            <p className="text-zinc-900 truncate">{session.photo_file || "N/A"}</p>
          </div>
          <div>
            <p className="text-zinc-600 mb-1">Price</p>
            <p className="text-teal-600">${session.basePrice || (session.amount ? parseFloat(session.amount as string).toFixed(2) : "0.00")}</p>
          </div>
          <div>
            <p className="text-zinc-600 mb-1">Status</p>
            <p className="text-zinc-900 capitalize">{session.status || "pending"}</p>
          </div>
        </div>

        {session.gif_url && (
          <div className="mb-8">
            <h3 className="text-zinc-800 mb-4">GIF Preview</h3>
            <div className="rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
              <img
                src={session.gif_url}
                alt={`GIF-${session.sessionId}`}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        )}

        <Separator className="bg-zinc-200 mb-8" />

        {/* --- Section B: Configuration --- */}
        <div className="mb-8">
          <h3 className="text-zinc-800 mb-4">Order Configuration</h3>
          <div className="mb-6">
            <label className="text-zinc-600 block mb-3">Number of Prints</label>
            <QuantitySelector value={quantity} onChange={setQuantity} />
          </div>

          {/* --- INLINE QR EXPANDER --- */}
          <div className="mb-6">
            <label className="text-zinc-600 block mb-3">Digital Options</label>

            <div className={`rounded-xl border-2 transition-all duration-200 overflow-hidden ${showQr
              ? "border-teal-500 bg-teal-50/30"
              : "border-zinc-200 bg-white hover:border-teal-200"
              }`}>
              <button
                type="button"
                onClick={() => setShowQr(!showQr)}
                className="w-full text-left p-4 flex items-center justify-between outline-none"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full transition-colors ${showQr ? "bg-teal-100" : "bg-zinc-100"}`}>
                    <Smartphone className={`w-5 h-5 ${showQr ? "text-teal-700" : "text-zinc-500"}`} />
                  </div>
                  <div>
                    <p className="text-zinc-900 font-medium">Get Digital Copy</p>
                    <p className="text-zinc-500 text-sm">
                      {showQr ? "Click to close QR code" : "Tap to view download QR"}
                    </p>
                  </div>
                </div>
                <div className="text-zinc-400">
                  {showQr ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {showQr && (
                <div className="px-4 pb-6 animate-in slide-in-from-top-2 fade-in duration-200">
                  <Separator className="bg-teal-200/50 mb-6" />

                  <div className="flex flex-col items-center text-center">
                    <div className="bg-white p-3 rounded-xl border border-zinc-200 shadow-sm mb-4">
                      <QRCode
                        value={session.share_url || session.photo_url || ""}
                        size={160}
                        className="w-40 h-40 mix-blend-multiply"
                        viewBox={`0 0 256 256`}
                      />
                    </div>
                    <p className="text-xs font-mono text-zinc-500 break-all px-8">
                      {session.share_url || session.photo_url || "No link available"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-zinc-50 rounded-lg p-5 border border-zinc-200">
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-zinc-700">
                <span>Subtotal</span>
                <span>₱{subtotal.toFixed(2)}</span>
              </div>
            </div>
            <Separator className="bg-zinc-300 mb-4" />
            <div className="flex justify-between items-center">
              <span className="text-zinc-800">GRAND TOTAL</span>
              <span className="text-teal-600 text-xl font-bold">
                ₱{grandTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <Separator className="bg-zinc-200 mb-8" />

        {/* --- Section C: Payment --- */}
        <div>
          <h3 className="text-zinc-800 mb-4">Payment & Actions</h3>
          <div className="mb-6">
            <label className="text-zinc-600 block mb-3">Select Payment Method</label>
            <div className="flex w-full items-center gap-3">
              <Button
                size="lg"
                disabled={isProcessing} // Disable while processing
                variant={paymentMethod === "cash" ? "default" : "outline"}
                onClick={() => setPaymentMethod("cash")}
                className={`h-20 flex-1 ${paymentMethod === "cash"
                  ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-500"
                  : "border-zinc-300 hover:bg-zinc-100"
                  }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <Banknote className="w-6 h-6" />
                  <span>CASH</span>
                </div>
              </Button>

              <Button
                size="lg"
                disabled={isProcessing} // Disable while processing
                variant={paymentMethod === "qr" ? "default" : "outline"}
                onClick={() => setPaymentMethod("qr")}
                className={`h-20 flex-1 ${paymentMethod === "qr"
                  ? "bg-purple-600 hover:bg-purple-700 border-purple-500"
                  : "border-zinc-300 hover:bg-zinc-100"
                  }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <QrCode className="w-6 h-6" />
                  <span>GCash</span>
                </div>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3">
            <Button
              size="lg"
              disabled={!paymentMethod || isProcessing} // Disable while processing
              onClick={handlePayAndPrint}
              className={`h-14 col-span-6 ${paymentMethod
                ? "bg-teal-600 hover:bg-teal-700"
                : "bg-zinc-200 text-zinc-400"
                }`}
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <Printer className="w-5 h-5 mr-2" />
              )}
              {isProcessing ? "PROCESSING..." : "PAY & PRINT"}
            </Button>
          </div>

          <Button
            size="lg"
            variant="outline"
            disabled={isProcessing} // Prevent cancel while printing
            onClick={handleCancel}
            className="w-full h-14 mt-3 border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
          >
            <XCircle className="w-5 h-5 mr-2" />
            CANCEL ORDER
          </Button>
        </div>
      </div>
    </ScrollArea >
  );
}