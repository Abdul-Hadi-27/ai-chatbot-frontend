import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import API from "../../services/api";

export const fetchChats = createAsyncThunk("chat/fetchChats", async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get("/chat/getchats");
    return data.chats;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load chats");
  }
});

export const fetchChat = createAsyncThunk("chat/fetchChat", async (chatId, { rejectWithValue }) => {
  try {
    const { data } = await API.get(`/chat/${chatId}`);
    return data.chat;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load chat");
  }
});

export const sendMessage = createAsyncThunk(
  "chat/sendMessage",
  async ({ message, chatId }, { rejectWithValue }) => {
    try {
      const { data } = await API.post("/chat/message", { message, chatId });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Message could not be sent");
    }
  },
);

export const renameChat = createAsyncThunk(
  "chat/renameChat",
  async ({ chatId, newTitle }, { rejectWithValue }) => {
    try {
      const { data } = await API.put(`/chat/rename/${chatId}`, { newTitle });
      return data.chat;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to rename chat");
    }
  },
);

export const deleteChat = createAsyncThunk(
  "chat/deleteChat",
  async (chatId, { rejectWithValue }) => {
    try {
      await API.delete(`/chat/${chatId}`);
      return chatId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to delete chat");
    }
  },
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    chats: [],
    activeChatId: null,
    messages: [],
    sending: false,
    loading: false,
    error: null,
  },
  reducers: {
    startNewChat: (state) => {
      state.activeChatId = null;
      state.messages = [];
      state.error = null;
    },
    addPendingMessage: (state, action) => {
      state.messages.push({ role: "user", content: action.payload });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.chats = action.payload;
      })
      .addCase(fetchChat.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChat.fulfilled, (state, action) => {
        state.loading = false;
        state.activeChatId = action.payload._id;
        state.messages = action.payload.messages || [];
      })
      .addCase(fetchChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sending = false;
        state.activeChatId = action.payload.chatId;
        state.messages.push({ role: "assistant", content: action.payload.reply });

        const existing = state.chats.find((chat) => chat._id === action.payload.chatId);
        if (!existing) {
          state.chats.unshift({
            _id: action.payload.chatId,
            title: state.messages[0]?.content?.slice(0, 50) || "New chat",
            updatedAt: new Date().toISOString(),
          });
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload;
        state.messages.push({
          role: "assistant",
          content: "I could not complete that request. Please try again.",
        });
      })
      .addCase(renameChat.fulfilled, (state, action) => {
        const chat = state.chats.find((item) => item._id === action.payload._id);
        if (chat) chat.title = action.payload.title;
      })
      .addCase(deleteChat.fulfilled, (state, action) => {
        state.chats = state.chats.filter((chat) => chat._id !== action.payload);
        if (state.activeChatId === action.payload) {
          state.activeChatId = null;
          state.messages = [];
        }
      });
  },
});

export const { startNewChat, addPendingMessage } = chatSlice.actions;
export default chatSlice.reducer;
