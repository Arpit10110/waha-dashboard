'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  from: string;
  body: string;
  timestamp: number;
  fromMe: boolean;
  hasMedia: boolean;
  event: string;
}

interface Session {
  name: string;
  status: string;
}

export default function Dashboard() {
  const [sessionStatus, setSessionStatus] = useState<string>('UNKNOWN');
  const [messages, setMessages] = useState<Message[]>([]);
  const [phone, setPhone] = useState('');
  const [messageText, setMessageText] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);

  const fetchSession = async () => {
    try {
      setLoadingSession(true);
      const res = await fetch('/api/session');
      const data = await res.json();
      // Data is array of sessions. Find 'default'
      const defaultSession = data.find((s: any) => s.name === 'default');
      if (defaultSession) {
        setSessionStatus(defaultSession.status);
      } else {
        setSessionStatus('NOT_FOUND');
      }
    } catch (error) {
      console.error('Error fetching session:', error);
      setSessionStatus('ERROR');
    } finally {
      setLoadingSession(false);
    }
  };

  const toggleSession = async (action: 'start' | 'stop') => {
    try {
      setLoadingSession(true);
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      await res.json();
      // Re-fetch status after a delay to allow changes to propagate
      setTimeout(fetchSession, 2000);
    } catch (error) {
      console.error(`Error ${action} session:`, error);
    } finally {
      setLoadingSession(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages');
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSend = async () => {
    if (!phone || !messageText) return;
    setIsSending(true);
    const formattedPhone = phone.length === 10 ? `91${phone}` : phone;
    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone, message: messageText }),
      });
      if (res.ok) {
        setMessageText('');
       setPhone('');
        setTimeout(fetchMessages, 1000);
      } else {
        alert('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error sending message');
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchMessages();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(fetchMessages, 3000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'WORKING':
      case 'SCAN_QR_CODE': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'STARTING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'STOPPED':
      case 'NOT_FOUND':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">WhatsApp Dashboard</h1>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
             <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={autoRefresh} 
                    onChange={() => setAutoRefresh(!autoRefresh)} 
                  />
                  <div className={`block w-10 h-6 rounded-full transition-colors ${autoRefresh ? 'bg-blue-600' : 'bg-gray-400'}`}></div>
                  <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${autoRefresh ? 'transform translate-x-4' : ''}`}></div>
                </div>
                <div className="ml-3 text-gray-700 font-medium">Auto Refresh</div>
              </label>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Controls */}
          <div className="space-y-8">
            
            {/* Session Control */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Session Status</h2>
              <div className="flex items-center justify-between mb-6">
                
                <span className={`px-4 py-2 rounded-full text-sm font-bold border ${getStatusColor(sessionStatus)}`}>
                  {sessionStatus}
                </span>

                <button 
                  onClick={fetchSession} 
                  disabled={loadingSession}
                  className="text-gray-500 hover:text-gray-700 transition"
                  title="Refresh Status"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => toggleSession('start')}
                  disabled={loadingSession}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  Start
                </button>
                <button
                  onClick={() => toggleSession('stop')}
                  disabled={loadingSession}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  Stop
                </button>
              </div>
            </section>

            {/* Send Message */}
            <form onSubmit={handleSend} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Send Message</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, ''); // Remove non-digits
                      if (val.length <= 10) {
                        setPhone(val);
                      }
                    }}
                    placeholder="e.g. 1234567890"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                  <p className="text-xs text-gray-500 mt-1">Include country code, no + required.</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type your message..."
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none"
                  />
                </div>

                <button
                  onClick={handleSend}
                  disabled={isSending || !phone || !messageText}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSending ? (
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                  ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        Send Message
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Messages Table */}
          <div className="lg:col-span-2">
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full min-h-[600px]">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                 <h2 className="text-xl font-semibold text-gray-800">Recent Messages</h2>
                 <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{messages.length} messages</span>
              </div>
              
              <div className="overflow-auto flex-grow">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">From</th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/2">Message</th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {messages.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="p-10 text-center text-gray-400">
                          No messages received yet.
                        </td>
                      </tr>
                    ) : (
                      messages.map((msg) => (
                        <tr key={msg.id} className="hover:bg-gray-50 transition-colors group">
                          <td className="p-4 align-top">
                             <div className="flex flex-col">
                                <span className="font-medium text-gray-900">{msg.from.replace('@c.us', '')}</span>
                                {msg.fromMe && <span className="text-[10px] text-gray-400 uppercase mt-0.5">Me</span>}
                             </div>
                          </td>
                          <td className={`p-4 align-top ${msg.fromMe ? 'text-right' : 'text-left'}`}>
                            <div className={`inline-block p-3 rounded-lg text-sm max-w-full break-words shadow-sm ${
                                msg.fromMe 
                                    ? 'bg-blue-600 text-white rounded-tr-none' 
                                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
                            }`}>
                                {msg.body}
                                {msg.hasMedia && (
                                    <div className="mt-2 text-xs opacity-75 italic flex items-center justify-end gap-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        Media
                                    </div>
                                )}
                            </div>
                            <div className="text-[10px] text-gray-400 mt-1 uppercase tracking-wide">{msg.event}</div>
                          </td>
                          <td className="p-4 align-top text-right text-xs text-gray-500 tabular-nums">
                            {new Date(msg.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            <div className="text-[10px] text-gray-300 mt-1">
                                {new Date(msg.timestamp * 1000).toLocaleDateString()}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
