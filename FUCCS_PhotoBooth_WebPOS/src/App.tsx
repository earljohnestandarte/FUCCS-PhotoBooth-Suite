import { useState, useEffect } from "react";
import { QueueCard } from "./components/QueueCard";
import { OrderDetails } from "./components/OrderDetails";
import { ScrollArea } from "./components/ui/scroll-area";
import { PhotoSession } from "./types";
import { fetchPhotoSessions } from "./services/photoSessionService";
import { io } from "socket.io-client";

export default function App() {
  const [sessions, setSessions] = useState<PhotoSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch orders from backend on component mount

  const loadSessions = async () => {
      try {
        setLoading(true);
        const response = await fetchPhotoSessions(1, 20);
        
        if (response.success && response.data) {
          setSessions(response.data);
          // Select first session by default
          if (response.data.length > 0) {
            setSelectedSessionId(response.data[0].id);
          }
        } else {
          setError(response.error || "Failed to fetch sessions");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };
    
  useEffect(() => {
    
    loadSessions();
  }, []);



  // WebSocket real-time updates
    useEffect(() => {
    // connect to websocket
    const socket = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket"],
      secure: true,
      rejectUnauthorized: false,
    });

    socket.on("connect", () => {
      console.log("Connected to WebSocket:", socket.id);
    });

    // When backend says new order created
    socket.on("newOrder: created", (newOrder) => {
      console.log("Realtime new order received:", newOrder);
      loadSessions();
      
    });

    return () => {
      socket.disconnect();
    };
  }, []);




  const selectedSession = sessions.find((s) => s.id === selectedSessionId);

  const updateSession = (updatedSession: PhotoSession) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === updatedSession.id ? updatedSession : s))
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-sm">
        <div className="px-6 py-4">
          <h1 className="tracking-tight">FU-CCS PhotoBooth WebPOS</h1>
          <p className="text-zinc-600 mt-1">Session Management & Checkout</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-89px)]">
        {/* Left Panel: Order Queue */}
        <div className="w-96 border-r border-zinc-200 bg-zinc-100/50">
          <div className="p-4 border-b border-zinc-200">
            <h2 className="text-zinc-700">Order Queue</h2>
            <p className="text-zinc-500 mt-1">
              {loading ? "Loading..." : `${sessions.length} pending sessions`}
            </p>
          </div>

          {error && (
            <div className="p-4 mx-2 mt-2 bg-red-50 border border-red-300 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <ScrollArea className="h-[calc(100vh-177px)]">
            <div className="p-4 space-y-3">
              {loading ? (
                <div className="text-center py-8 text-zinc-500">
                  Loading sessions...
                </div>
              ) : sessions.length === 0 ? (
                <div className="text-center py-8 text-zinc-500">
                  No sessions available
                </div>
              ) : (
                sessions.map((session) => (
                  <QueueCard
                    key={session.id}
                    session={session}
                    isSelected={session.id === selectedSessionId}
                    onClick={() => setSelectedSessionId(session.id)}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel: Order Details & Checkout */}
        <div className="flex-1 bg-white">
          {selectedSession ? (
            <OrderDetails
              session={selectedSession}
              onUpdate={updateSession}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-zinc-500">
                {loading ? "Loading sessions..." : "Select a session to begin"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}