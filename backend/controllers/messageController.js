import Message from '../models/Message.js';
import User from '../models/User.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { emitToUser, sendRealtimeNotification } from '../socket.js';

/**
 * @desc    Send a message to another user
 * @route   POST /api/messages
 * @access  Private
 */
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;

    if (!receiverId || !content?.trim()) {
      return sendError(res, 400, 'Receiver and message content are required');
    }

    if (receiverId === req.user._id.toString()) {
      return sendError(res, 400, 'You cannot message yourself');
    }

    const receiver = await User.findById(receiverId).select('_id fullName role isActive');
    if (!receiver || !receiver.isActive) {
      return sendError(res, 404, 'Recipient not found');
    }

    const message = await Message.create({
      senderId: req.user._id,
      receiverId,
      content: content.trim()
    });

    const populated = await Message.findById(message._id)
      .populate('senderId', 'fullName role')
      .populate('receiverId', 'fullName role');

    // Real-time delivery to the recipient
    const senderName = req.user.fullName || 'Someone';
    const preview = content.trim().slice(0, 80);
    emitToUser(receiverId, 'new-message', {
      message: populated,
      from: { _id: req.user._id, fullName: senderName }
    });
    sendRealtimeNotification(receiverId, {
      title: 'New message',
      message: `${senderName}: ${preview}`,
      type: 'message',
      link: `/${receiver.role === 'lawyer' ? 'lawyer' : 'client'}/messages`
    });

    sendSuccess(res, 201, 'Message sent', populated);
  } catch (error) {
    console.error('Error sending message:', error);
    sendError(res, 500, 'Failed to send message');
  }
};

/**
 * @desc    Get conversation list (other party, last message, unread count)
 * @route   GET /api/messages/conversations
 * @access  Private
 */
export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    })
      .sort({ createdAt: -1 })
      .populate('senderId', 'fullName role')
      .populate('receiverId', 'fullName role');

    const conversations = {};
    for (const msg of messages) {
      const isSender = msg.senderId._id.toString() === userId.toString();
      const other = isSender ? msg.receiverId : msg.senderId;
      const otherId = other._id.toString();

      if (!conversations[otherId]) {
        conversations[otherId] = {
          user: other,
          lastMessage: msg.content,
          lastMessageAt: msg.createdAt,
          unreadCount: 0
        };
      }
      if (!isSender && !msg.read) {
        conversations[otherId].unreadCount += 1;
      }
    }

    const list = Object.values(conversations).sort(
      (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)
    );

    sendSuccess(res, 200, 'Conversations retrieved', list);
  } catch (error) {
    console.error('Error getting conversations:', error);
    sendError(res, 500, 'Failed to get conversations');
  }
};

/**
 * @desc    Get message thread with a user (marks incoming as read)
 * @route   GET /api/messages/thread/:userId
 * @access  Private
 */
export const getThread = async (req, res) => {
  try {
    const { userId } = req.params;
    const me = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: me, receiverId: userId },
        { senderId: userId, receiverId: me }
      ]
    })
      .sort({ createdAt: 1 })
      .populate('senderId', 'fullName role')
      .populate('receiverId', 'fullName role');

    // Mark messages sent to me as read
    await Message.updateMany(
      { senderId: userId, receiverId: me, read: false },
      { read: true }
    );

    sendSuccess(res, 200, 'Messages retrieved', messages);
  } catch (error) {
    console.error('Error getting thread:', error);
    sendError(res, 500, 'Failed to get messages');
  }
};
