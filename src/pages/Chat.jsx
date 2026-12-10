import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  Bot,
  Edit3,
  Menu,
  MessageSquarePlus,
  MoreHorizontal,
  Paperclip,
  Send,
  Trash2,
  X,
  LogOut,
  Pencil,
} from "lucide-react";
import {
  addPendingMessage,
  deleteChat,
  fetchChat,
  fetchChats,
  renameChat,
  sendMessage,
  startNewChat,
} from "../store/slices/chatSlice";
import { logout } from "../store/slices/authSlice";
import { toast } from "react-toastify";

const Chat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { chatId } = useParams();
  const { chats, messages, sending, loading, activeChatId } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);
  const [input, setInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuId, setMenuId] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    dispatch(fetchChats()).then((result) => {
      if (fetchChats.rejected.match(result)) {
        toast.error(result.payload || "Could not load conversations");
      }
    });
  }, [dispatch]);

  useEffect(() => {
    if (chatId) {
      dispatch(fetchChat(chatId)).then((result) => {
        if (fetchChat.rejected.match(result)) {
          toast.error(result.payload || "Could not load conversation");
        }
      });
    } else {
      dispatch(startNewChat());
    }
  }, [chatId, dispatch]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const submit = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    dispatch(addPendingMessage(text));
    setInput("");
    const result = await dispatch(sendMessage({ message: text, chatId: activeChatId }));
    if (sendMessage.fulfilled.match(result)) {
      navigate(`/chat/${result.payload.chatId}`);
    } else {
      toast.error(result.payload || "Message could not be sent");
    }
  };

  const openChat = (id) => {
    setSidebarOpen(false);
    navigate(`/chat/${id}`);
  };

  const newChat = () => {
    dispatch(startNewChat());
    setSidebarOpen(false);
    navigate("/chat");
  };

  const startRename = (chat) => {
    setMenuId(null);
    setRenamingId(chat._id);
    setRenameValue(chat.title);
  };

  const submitRename = async (chat) => {
    const title = renameValue.trim();
    if (!title) return;
    const result = await dispatch(renameChat({ chatId: chat._id, newTitle: title }));
    if (renameChat.fulfilled.match(result)) {
      setRenamingId(null);
      toast.success("Conversation renamed");
    } else {
      toast.error("Could not rename conversation");
    }
  };

  const handleDelete = async (chat) => {
    setMenuId(null);
    const result = await dispatch(deleteChat(chat._id));
    if (deleteChat.fulfilled.match(result)) {
      toast.success("Conversation deleted");
      if (activeChatId === chat._id) navigate("/chat");
    } else {
      toast.error("Could not delete conversation");
    }
  };

  const handleLogout = async () => {
    const result = await dispatch(logout());
    if (logout.fulfilled.match(result)) {
      toast.success("Signed out successfully");
      navigate("/login");
    } else {
      toast.error(result.payload || "Unable to sign out");
    }
  };

  const suggestions = [
    { title: "Plan a project", text: "Help me plan a project from idea to launch" },
    { title: "Write clearly", text: "Rewrite this text to make it clearer and more engaging" },
    { title: "Learn a topic", text: "Teach me a new topic in simple, practical steps" },
    { title: "Brainstorm ideas", text: "Give me creative ideas for solving an interesting problem" },
  ];

  const initials = `${user?.firstName?.[0] || "U"}${user?.lastName?.[0] || ""}`.toUpperCase();

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#171a2d] text-[#eef0f7]">
      {sidebarOpen && (
        <button aria-label="Close sidebar" className="fixed inset-0 z-30 bg-[#171a2d]/30 backdrop-blur-sm md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-[#31364e] bg-[#1d2136] transition-transform duration-300 md:relative md:w-[260px] md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[72px] items-center justify-between px-5">
          <button onClick={newChat} className="flex items-center gap-2.5 text-[#f4f5fb]">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#6264dc] text-white shadow-[0_8px_18px_rgba(98,100,220,.22)]">
              <Bot size={19} />
            </span>
            <span className="text-[17px] font-semibold">Nora AI</span>
          </button>
          <button className="grid h-9 w-9 place-items-center rounded-lg text-[#9297a7] hover:bg-[#f2f3f7] md:hidden" onClick={() => setSidebarOpen(false)}><X size={19} /></button>
        </div>

        <div className="px-3 pb-3">
          <button onClick={newChat} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#6264dc] text-sm font-semibold text-white shadow-[0_8px_20px_rgba(98,100,220,.16)] transition hover:bg-[#5658c9]">
            <MessageSquarePlus size={17} /> New conversation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <p className="px-3 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#777c91]">Conversations</p>
          {chats.map((chat) => (
            <div key={chat._id} className={`group relative mb-1 rounded-xl ${activeChatId === chat._id ? "bg-[#303555]" : "hover:bg-[#24293f]"}`}>
              {renamingId === chat._id ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    submitRename(chat);
                  }}
                  className="flex h-11 items-center gap-1 px-2"
                >
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(event) => setRenameValue(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setRenamingId(null);
                    }}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-[#6264dc] bg-[#171a2d] px-2 text-sm text-[#f4f5fb] outline-none"
                  />
                  <button type="submit" className="h-8 rounded-lg bg-[#6264dc] px-2 text-xs font-semibold text-white">Save</button>
                </form>
              ) : (
                <button onClick={() => openChat(chat._id)} className="flex h-11 w-full items-center gap-2.5 px-3 pr-10 text-left">
                  <Edit3 size={15} className={activeChatId === chat._id ? "text-[#aeb0f8]" : "text-[#777d94]"} />
                  <span className="truncate text-sm text-[#cfd3df]">{chat.title}</span>
                </button>
              )}
              <button onClick={() => setMenuId(menuId === chat._id ? null : chat._id)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#9da3b2] opacity-100 hover:bg-[#343a52] md:opacity-0 md:group-hover:opacity-100">
                <MoreHorizontal size={17} />
              </button>
              {menuId === chat._id && (
                <div className="absolute right-1 top-10 z-20 w-36 rounded-xl border border-[#41475f] bg-[#24293f] p-1 shadow-[0_12px_32px_rgba(0,0,0,.28)]">
                  <button onClick={() => startRename(chat)} className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm text-[#d0d3df] hover:bg-[#303555]"><Pencil size={14} /> Rename</button>
                  <button onClick={() => handleDelete(chat)} className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm text-red-400 hover:bg-[#3b2d3c]"><Trash2 size={14} /> Delete</button>
                </div>
              )}
            </div>
          ))}
          {chats.length === 0 && (
            <p className="px-3 py-5 text-sm leading-6 text-[#777c91]">Your saved conversations will appear here.</p>
          )}
        </div>

        <div className="border-t border-[#31364e] p-3">
          <div className="flex items-center gap-3 rounded-xl p-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e9eafa] text-xs font-bold text-[#6264dc]">{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#e3e5ee]">{user?.firstName} {user?.lastName}</p>
              <p className="truncate text-xs text-[#858a9d]">{user?.email}</p>
            </div>
            <button onClick={handleLogout} title="Sign out" className="grid h-9 w-9 place-items-center rounded-lg text-[#9da3b1] hover:bg-[#f3f4f7] hover:text-red-500"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#30354c] bg-[#1d2136]/95 px-4 backdrop-blur sm:px-6 md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8eaf0] text-[#70768a] md:hidden"><Menu size={20} /></button>
            <div className="min-w-0">
              <h1 className="hidden text-sm font-semibold text-[#edf0f7] sm:block">Nora AI</h1>
              <h1 className="truncate text-sm font-semibold text-[#edf0f7] sm:hidden">Welcome, {user?.firstName || "there"}!</h1>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-[#858b9e]"><span className="h-1.5 w-1.5 rounded-full bg-[#67bf8c]" /> Online</div>
            </div>
          </div>
        </header>

        <section className="relative flex min-h-0 flex-1 flex-col">
          {messages.length === 0 ? (
            <div className="flex min-h-0 flex-1 items-start justify-start overflow-y-auto px-4 py-6 sm:items-center sm:justify-center sm:px-5 sm:py-8">
              <div className="w-full max-w-[760px] text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#ededfb] text-[#6264dc] shadow-[0_10px_30px_rgba(98,100,220,.10)]">
                  <Bot size={27} />
                </div>
                <h2 className="mt-5 break-words text-xl font-semibold leading-tight tracking-tight text-[#f1f3f9] sm:text-[30px]">
                  Welcome, {user?.firstName || "there"}!
                </h2>
                <p className="mt-2 text-sm text-[#969daf]">How can I help you today? Ask a question or start with one of these ideas.</p>
                <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion.title} onClick={() => setInput(suggestion.text)} className="group rounded-2xl border border-[#343a52] bg-[#1d2136] p-4 transition hover:-translate-y-0.5 hover:border-[#6264dc] hover:bg-[#242940]">
                      <span className="text-sm font-semibold text-[#e1e4ed]">{suggestion.title}</span>
                      <span className="mt-1.5 block text-xs leading-5 text-[#969daf]">{suggestion.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
              <div className="mx-auto max-w-[760px] space-y-6">
                {loading ? (
                  <div className="grid h-40 place-items-center"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e1e3ec] border-t-[#6264dc]" /></div>
                ) : messages.map((message, index) => (
                  <div key={`${message.role}-${index}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    {message.role !== "user" && (
                      <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#ededfb] text-[#6264dc]"><Bot size={16} /></div>
                    )}
                    <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-[14px] leading-7 sm:max-w-[72%] ${
                      message.role === "user"
                        ? "rounded-tr-md bg-[#6264dc] text-white"
                        : "rounded-tl-md border border-[#343a52] bg-[#242940] text-[#dde1ec] shadow-[0_4px_16px_rgba(0,0,0,.12)]"
                    }`}>
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#ededfb] text-[#6264dc]"><Bot size={16} /></div>
                    <div className="flex h-11 items-center gap-1.5 rounded-2xl rounded-tl-md border border-[#343a52] bg-[#242940] px-4">
                      {[0, 1, 2].map((dot) => <span key={dot} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#aaaed8]" style={{ animationDelay: `${dot * 120}ms` }} />)}
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            </div>
          )}

          <div className="shrink-0 bg-gradient-to-t from-[#171a2d] via-[#171a2d] to-transparent px-4 pb-4 pt-3 sm:px-6">
            <form onSubmit={submit} className="mx-auto flex max-w-[760px] items-end gap-2 rounded-2xl border border-[#3a4058] bg-[#242940] p-2 shadow-[0_10px_32px_rgba(0,0,0,.20)]">
              <button type="button" title="Attachments are not configured" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#9da2b1] hover:bg-[#f5f6f9]"><Paperclip size={18} /></button>
              <textarea
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) submit(event);
                }}
                placeholder="Message Nora..."
                className="max-h-32 min-h-10 flex-1 resize-none border-0 bg-transparent px-1 py-2.5 text-[14px] text-[#edf0f7] outline-none placeholder:text-[#858b9e]"
              />
              <button type="submit" disabled={!input.trim() || sending} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#6264dc] text-white shadow-[0_6px_16px_rgba(98,100,220,.20)] transition hover:bg-[#5658c9] disabled:bg-[#e1e3e9] disabled:shadow-none">
                <Send size={17} />
              </button>
            </form>
            <p className="mx-auto mt-2 max-w-[760px] text-center text-[11px] text-[#adb1bd]">Nora can make mistakes. Check important information.</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Chat;
