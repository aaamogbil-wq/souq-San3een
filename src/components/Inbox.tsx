import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Message, ChatThread } from '../types';
import { Send, MessageSquare, Clock, ArrowLeft } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, setDoc, doc, Timestamp } from 'firebase/firestore';
import { Language, t } from '../lib/translations';

interface InboxProps {
  currentUser: UserProfile;
  initialSelectedThreadId?: string;
  onClose?: () => void;
  lang?: Language;
}

export default function Inbox({
  currentUser,
  initialSelectedThreadId,
  onClose,
  lang = 'en'
}: InboxProps) {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThread, setActiveThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'threads' | 'chat'>('threads');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isRtl = lang === 'ar';

  // 1. Listen for user's chat threads
  useEffect(() => {
    // We execute queries for both roles (since user can be a buyer or an artisan)
    const threadsRef = collection(db, 'threads');
    
    // Listen for buyer threads
    const qBuyer = query(threadsRef, where('buyerId', '==', currentUser.uid));
    const unsubBuyer = onSnapshot(qBuyer, (snap) => {
      const buyerList: ChatThread[] = [];
      snap.forEach(doc => {
        buyerList.push({ id: doc.id, ...doc.data() } as ChatThread);
      });
      mergeAndSortThreads(buyerList, 'buyer');
    }, (err) => console.warn("Firestore listener restricted, using mock chats or fallback:", err));

    // Listen for artisan threads
    const qArtisan = query(threadsRef, where('artisanId', '==', currentUser.uid));
    const unsubArtisan = onSnapshot(qArtisan, (snap) => {
      const artisanList: ChatThread[] = [];
      snap.forEach(doc => {
        artisanList.push({ id: doc.id, ...doc.data() } as ChatThread);
      });
      mergeAndSortThreads(artisanList, 'artisan');
    }, (err) => console.warn("Firestore listener restricted, using mock chats or fallback:", err));

    return () => {
      unsubBuyer();
      unsubArtisan();
    };
  }, [currentUser.uid]);

  // Helper to merge threads fetched from buyer & artisan queries
  const threadMap = useRef<Map<string, ChatThread>>(new Map());
  const mergeAndSortThreads = (newList: ChatThread[], source: 'buyer' | 'artisan') => {
    newList.forEach(t => {
      threadMap.current.set(t.id, t);
    });

    const merged = Array.from(threadMap.current.values()) as ChatThread[];
    // Sort by lastMessageTime descending
    merged.sort((a, b) => {
      const timeA = a.lastMessageTime?.seconds || 0;
      const timeB = b.lastMessageTime?.seconds || 0;
      return timeB - timeA;
    });

    setThreads(merged);

    // If initial selected thread is specified, set it active
    if (initialSelectedThreadId) {
      const match = merged.find(t => t.id === initialSelectedThreadId);
      if (match) {
        setActiveThread(match);
        setViewMode('chat');
      }
    }
  };

  // 2. Listen for messages in active thread
  useEffect(() => {
    if (!activeThread) return;

    const messagesRef = collection(db, 'messages');
    const q = query(
      messagesRef,
      where('threadId', '==', activeThread.id),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const fetched: Message[] = [];
      snap.forEach(doc => {
        fetched.push({ id: doc.id, ...doc.data() } as Message);
      });
      setMessages(fetched);
      scrollToBottom();
    });

    return () => unsubscribe();
  }, [activeThread]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeThread) return;

    setIsSending(true);
    const textToSend = newMessage;
    setNewMessage('');

    try {
      const messageData = {
        threadId: activeThread.id,
        senderId: currentUser.uid,
        senderName: currentUser.name,
        text: textToSend,
        createdAt: Timestamp.now()
      };

      // Add to messages collection
      await addDoc(collection(db, 'messages'), messageData);

      // Update thread lastMessage details
      const threadRef = doc(db, 'threads', activeThread.id);
      await setDoc(threadRef, {
        lastMessage: textToSend,
        lastMessageTime: Timestamp.now()
      }, { merge: true });

      scrollToBottom();
    } catch (error) {
      console.error("Error sending message: ", error);
    } finally {
      setIsSending(false);
    }
  };

  const getRecipientName = (thread: ChatThread) => {
    return currentUser.uid === thread.buyerId ? thread.artisanName : thread.buyerName;
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div id="inbox-container" className="max-w-4xl mx-auto bg-white border border-natural-border rounded-3xl overflow-hidden shadow-xs h-[600px] flex font-sans text-start">
      
      {/* Sidebar - Thread List */}
      <div className={`w-full md:w-80 border-r border-l border-natural-border flex flex-col h-full bg-natural-input/20 ${viewMode === 'chat' ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-5 border-b border-natural-border flex items-center justify-between bg-white">
          <h2 className="font-serif font-bold text-natural-sage tracking-tight text-lg">
            {isRtl ? 'الاستفسارات والرسائل' : 'Inquiries'}
          </h2>
          {onClose && (
            <button 
              onClick={onClose}
              className="text-xs font-semibold text-natural-sage hover:text-natural-olive cursor-pointer"
            >
              {isRtl ? 'إغلاق' : 'Close'}
            </button>
          )}
        </div>

        <div className="flex-grow overflow-y-auto p-3 space-y-1">
          {threads.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              <MessageSquare className="w-8 h-8 text-natural-olive/30 mx-auto mb-2.5" />
              {isRtl ? 'لا توجد محادثات نشطة حالياً' : 'No active conversations yet'}
            </div>
          ) : (
            threads.map((thread) => (
              <button
                id={`thread-item-${thread.id}`}
                key={thread.id}
                onClick={() => {
                  setActiveThread(thread);
                  setViewMode('chat');
                }}
                className={`w-full text-start p-3.5 rounded-2xl transition-all flex items-start gap-3 border cursor-pointer ${
                  activeThread?.id === thread.id
                    ? 'bg-natural-olive/10 border-natural-olive/25 shadow-2xs'
                    : 'bg-white border-transparent hover:bg-natural-input/40'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-natural-olive/10 text-natural-olive flex items-center justify-center font-bold text-sm uppercase flex-shrink-0">
                  {getRecipientName(thread).charAt(0)}
                </div>
                <div className="flex-grow min-w-0 text-start">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-bold text-natural-sage text-xs truncate">
                      {getRecipientName(thread)}
                    </span>
                    <span className="text-[9px] text-gray-400 flex items-center gap-0.5 whitespace-nowrap">
                      <Clock className="w-2.5 h-2.5" />
                      {formatTime(thread.lastMessageTime)}
                    </span>
                  </div>
                  {thread.productTitle && (
                    <span className="text-[9px] font-semibold text-natural-terracotta block truncate uppercase tracking-wider mb-1 text-start">
                      {isRtl ? 'المنتج:' : 'Product:'} {thread.productTitle}
                    </span>
                  )}
                  <p className="text-xs text-gray-500 truncate font-light text-start">
                    {thread.lastMessage || (isRtl ? 'ابدأ المحادثة...' : 'Start the conversation...')}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={`flex-grow flex flex-col h-full bg-white ${viewMode === 'threads' ? 'hidden md:flex' : 'flex'}`}>
        {activeThread ? (
          <>
            {/* Active Thread Header */}
            <div className="p-4 border-b border-natural-border flex items-center justify-between bg-white flex-shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setViewMode('threads')}
                  className="md:hidden p-1.5 hover:bg-natural-input/50 rounded-lg cursor-pointer"
                >
                  <ArrowLeft className={`w-4 h-4 text-natural-sage ${isRtl ? 'rotate-180' : ''}`} />
                </button>
                <div className="text-start">
                  <h3 className="font-serif font-bold text-natural-sage text-sm">
                    {getRecipientName(activeThread)}
                  </h3>
                  {activeThread.productTitle && (
                    <span className="text-[10px] font-semibold text-natural-terracotta">
                      {isRtl ? 'استفسار عن:' : 'Inquiry about:'} {activeThread.productTitle}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Message Thread */}
            <div className="flex-grow overflow-y-auto p-5 space-y-3.5 bg-natural-input/10">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  {isRtl ? 'أرسل رسالة لبدء النقاش حول الاستفسار.' : 'Send a message to start inquiry discussions.'}
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === currentUser.uid;
                  return (
                    <div 
                      key={msg.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs leading-relaxed ${
                        isMe 
                          ? 'bg-natural-sage text-white rounded-br-none' 
                          : 'bg-white text-natural-dark border border-natural-border rounded-bl-none'
                      }`}>
                        {!isMe && (
                          <span className="block text-[9px] font-bold uppercase text-natural-terracotta tracking-wider mb-1 text-start">
                            {msg.senderName}
                          </span>
                        )}
                        <p className="font-light text-start">{msg.text}</p>
                        <span className={`block text-[8px] mt-1 text-right ${isMe ? 'text-gray-200' : 'text-gray-400'}`}>
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-natural-border flex gap-2.5 bg-white flex-shrink-0">
              <input
                type="text"
                required
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={isRtl ? 'اكتب رسالتك هنا...' : 'Type your message here...'}
                className="flex-grow bg-natural-input/50 border border-natural-border text-natural-dark text-sm px-4 py-3 rounded-2xl focus:outline-hidden focus:ring-1 focus:ring-natural-olive text-start"
              />
              <button
                id="send-message-btn"
                type="submit"
                disabled={isSending || !newMessage.trim()}
                className="p-3 bg-natural-sage hover:bg-natural-olive disabled:bg-natural-input text-white rounded-xl transition-colors cursor-pointer flex-shrink-0 active:scale-95"
              >
                <Send className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-gray-400">
            <MessageSquare className="w-12 h-12 text-natural-olive/30 mb-3.5" />
            <h3 className="font-serif font-bold text-natural-sage mb-1">
              {isRtl ? 'لم يتم اختيار محادثة' : 'No Active Chat'}
            </h3>
            <p className="text-xs text-gray-400 max-w-xs leading-normal">
              {isRtl 
                ? 'اختر محادثة استفسار نشطة من القائمة الجانبية أو اضغط على "استفسر من الحرفي" في صفحة تفاصيل المنتج.'
                : 'Select an existing inquiry thread from the sidebar or click "Ask Artisan" on a product listing.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
