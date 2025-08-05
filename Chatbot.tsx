import React, { useState, useEffect } from "react";

import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import "./Chatbot.css";
import { FaPlus } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";

type Mode = "creative" | "balanced" | "strict";
type View = "main" | "history";

interface ModeInfo {
  icon: React.ReactNode;
  name: string;
  description: string;
}

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  rating?: "like" | "dislike" | null;
};

type FeedbackIssue = {
  id: string;
  label: string;
};

const URL = "https://6ef6df7835f7.ngrok-free.app";

const MODES: Record<Mode, ModeInfo> = {
  creative: {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9.5 19.5V18H14.5V19.5C14.5 20.33 13.83 21 13 21H11C10.17 21 9.5 20.33 9.5 19.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 3C7.58172 3 4 6.58172 4 11C4 13.9631 5.60879 16.5457 8 17.9283V16C8 14.8954 8.89543 14 10 14H14C15.1046 14 16 14.8954 16 16V17.9283C18.3912 16.5457 20 13.9631 20 11C20 6.58172 16.4183 3 12 3Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
    name: "Creative mode",
    description:
      "Generates imaginative and open-ended responses for creative projects.",
  },
  balanced: {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3V7M12 17V21"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M18.364 5.63604L15.5355 8.46447M8.46447 15.5355L5.63604 18.364"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M21 12H17M7 12H3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    name: "Balanced mode",
    description:
      "Provides helpful responses while maintaining appropriate boundaries.",
  },
  strict: {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3L20 7V17L12 21L4 17V7L12 3Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 3V21" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 7L20 7" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    name: "Strict mode",
    description:
      "Strictly follows predefined rules and guidelines for responses.",
  },
};

const FEEDBACK_ISSUES: FeedbackIssue[] = [
  { id: "incorrect", label: "Incorrect information" },
  { id: "incomplete", label: "Incomplete response" },
  { id: "irrelevant", label: "Irrelevant to my question" },
  { id: "unclear", label: "Unclear or confusing" },
  { id: "other", label: "Other issue" },
];

const SETTINGS_SECTIONS = [
  {
    key: "Account",
    label: "Account",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 22V20C21 17.7909 19.2091 16 17 16H7C4.79086 16 3 17.7909 3 20V22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    key: "Appearance",
    label: "Appearance",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3V5M12 19V21M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    key: "Data Controls",
    label: "Data Controls",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M8 7H16M8 11H16M8 15H13"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    key: "Connected Apps",
    label: "Connected Apps",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M7 7H17V17H7V7Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
];

// Helper to format timestamps for display
function formatTimestamp(ts: string) {
  if (!ts) return "";
  const d = new Date(ts);
  if (isNaN(d.getTime())) return ts;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const Chatbot: React.FC = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedMode, setSelectedMode] = useState<Mode>("balanced");
  const [activeView, setActiveView] = useState<View>("main");
  const [showVersionDropdown, setShowVersionDropdown] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState("FI 2");
  const [chatHistory, setChatHistory] = useState<
    Array<{
      title: string;
      timestamp: string;
      messages: Message[];
    }>
  >([]);
  const [currentChatIndex, setCurrentChatIndex] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [isVersionDropdownOpen, setIsVersionDropdownOpen] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState("");
  const [feedbackDetails, setFeedbackDetails] = useState("");
  const [currentMessageIndex, setCurrentMessageIndex] = useState<number | null>(
    null
  );
  const [editingMessageIndex, setEditingMessageIndex] = useState<number | null>(
    null
  );
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 480);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [historyStartDate, setHistoryStartDate] = useState("");
  const [historyEndDate, setHistoryEndDate] = useState("");
  const [openMenuPopup, setOpenMenuPopup] = useState<string | null>(null);
  const [settingsSection, setSettingsSection] = useState("Account");
  const [theme, setTheme] = useState<"light" | "dark" | "system">("dark");
  const [improveModel, setImproveModel] = useState(true);
  const [personalizeGrok, setPersonalizeGrok] = useState(false);
  const [helpDropdownOpen, setHelpDropdownOpen] = useState(false);
  // Add state for tools dropdown
  const [showToolsDropdown, setShowToolsDropdown] = useState(false);
  const toolsButtonRef = React.useRef<HTMLButtonElement>(null);
  const [toolsDropdownHover, setToolsDropdownHover] = useState(false);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showToolsDropdown) return;
    function handleClick(e: MouseEvent) {
      if (
        toolsButtonRef.current &&
        !toolsButtonRef.current.contains(e.target as Node)
      ) {
        // If click is outside both button and dropdown, close
        const dropdown = document.getElementById("tools-dropdown-menu");
        if (dropdown && !dropdown.contains(e.target as Node)) {
          setShowToolsDropdown(false);
        }
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showToolsDropdown]);

  // Helper to parse chat timestamp string to Date object (returns null if invalid)
  function parseChatTimestamp(ts: string): Date | null {
    // Accepts ISO string or fallback to Date parsing
    const d = new Date(ts);
    return isNaN(d.getTime()) ? null : d;
  }

  useEffect(() => {
    const handleResize = () => {
      const isDesktop = window.innerWidth > 480;
      setIsMobile(isDesktop);
    };

    // Initial check
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const timestamp = new Date().toISOString();

    if (editingMessageIndex !== null) {
      // Update existing message
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[editingMessageIndex] = {
          ...newMessages[editingMessageIndex],
          content: input,
          timestamp,
        };
        return newMessages;
      });

      // Update chat history if needed
      if (currentChatIndex !== null) {
        setChatHistory((prev) => {
          const updated = [...prev];
          updated[currentChatIndex].messages[editingMessageIndex] = {
            ...updated[currentChatIndex].messages[editingMessageIndex],
            content: input,
            timestamp,
          };
          return updated;
        });
      }

      setEditingMessageIndex(null);
    } else {
      // Add new message
      const newMessage = {
        role: "user" as const,
        content: input,
        timestamp,
      };

      setMessages((prev) => [...prev, newMessage]);

      if (currentChatIndex === null) {
        const newChat = {
          title: input.slice(0, 25) + (input.length > 25 ? "..." : ""),
          timestamp: new Date().toISOString(),
          messages: [newMessage],
        };
        setChatHistory((prev) => [newChat, ...prev]);
        setCurrentChatIndex(0);
      } else {
        setChatHistory((prev) => {
          const updated = [...prev];
          updated[currentChatIndex].messages.push(newMessage);
          return updated;
        });
      }
    }

    setInput("");

    // Reset the input container height
    const container = document.querySelector(
      ".chat-input-container"
    ) as HTMLElement;
    if (container) {
      container.style.height = "160px";
    }

    // Reset the input height
    const textarea = document.querySelector(
      ".chat-input"
    ) as HTMLTextAreaElement;
    if (textarea) {
      textarea.style.height = "auto";
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setCurrentChatIndex(null);
  };

  const selectChat = (index: number) => {
    setCurrentChatIndex(index);
    setMessages(chatHistory[index].messages);
  };

  const handleModeSelect = (mode: Mode) => {
    setSelectedMode(mode);
  };

  const toggleView = () => {
    setActiveView(activeView === "main" ? "history" : "main");
  };

  const toggleVersionDropdown = () => {
    setShowVersionDropdown(!showVersionDropdown);
  };

  const selectVersion = (version: string) => {
    setSelectedVersion(version);
    setShowVersionDropdown(false);
  };

  const featureItems = [
    "Image to Text...",
    "Assist Students in Semesters...",
    "Image Generation",
  ];

  const toggleSearch = () => {
    setIsSearching(!isSearching);
    if (!isSearching) {
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === "") {
      setSearchResults([]);
      return;
    }
    const results = chatHistory
      .map((chat, index) => {
        const titleMatch = chat.title
          .toLowerCase()
          .includes(query.toLowerCase());
        const contentMatch = chat.messages.some((msg) =>
          msg.content.toLowerCase().includes(query.toLowerCase())
        );
        return titleMatch || contentMatch ? index : -1;
      })
      .filter((index) => index !== -1);
    setSearchResults(results);
  };

  const toggleSidebar = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    // Reset height to auto to get the correct scrollHeight
    e.target.style.height = "auto";

    // Calculate new height based on content
    const newHeight = Math.min(e.target.scrollHeight, 394); // Cap at max height

    // Set the new height
    e.target.style.height = `${newHeight}px`;

    // Get the container
    const container = e.target.parentElement;
    if (container) {
      // Set container height to match input height plus padding
      container.style.height = `${newHeight + 6}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleAction = (action: string, messageIndex?: number) => {
    if (action === "translate") {
      if (!input.trim()) return; // Don't select if input is empty
      setSelectedAction((prev) => (prev === action ? null : action));
    } else {
      setSelectedAction((prev) => (prev === action ? null : action));
    }
    switch (action) {
      case "translate":
        if (input.trim()) {
          setIsTranslating(true);
          setTimeout(() => {
            const translatedText = `[Translated to ${targetLanguage}]: ${input}`;
            setInput(translatedText);
            setIsTranslating(false);
            setSelectedAction(null); // Deselect after translation
          }, 1000);
        }
        break;
      case "edit":
        if (typeof messageIndex === "number") {
          const messageToEdit = messages[messageIndex];
          if (messageToEdit && messageToEdit.role === "user") {
            setInput(messageToEdit.content);
            setEditingMessageIndex(messageIndex);
            // Focus the input
            const textarea = document.querySelector(
              ".chat-input"
            ) as HTMLTextAreaElement;
            if (textarea) {
              textarea.focus();
            }
          }
        }
        break;
      case "improve":
        // Handle improve action
        break;
      case "image-to-text":
        // Handle image to text action
        break;
      case "image-generation":
        // Handle image generation action
        break;
      case "restart":
        // Handle restart action
        break;
      default:
        break;
    }
  };

  const handleLogout = () => {
    // Clear any user data or tokens here if needed
    navigate("/");
  };

  const handleRating = (index: number, rating: "like" | "dislike") => {
    setMessages((prev) => {
      const newMessages = [...prev];
      if (newMessages[index].rating === rating) {
        newMessages[index].rating = null;
      } else {
        newMessages[index].rating = rating;
      }
      return newMessages;
    });

    if (rating === "dislike") {
      setCurrentMessageIndex(index);
      setShowFeedbackModal(true);
    }
  };

  const handleFeedbackSubmit = () => {
    // Here you would typically send the feedback to your backend
    console.log("Feedback submitted:", {
      messageIndex: currentMessageIndex,
      issue: selectedIssue,
      details: feedbackDetails,
    });

    setShowFeedbackModal(false);
    setSelectedIssue("");
    setFeedbackDetails("");
    setCurrentMessageIndex(null);
  };

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  const renderInitialPage = () => {
    return (
      <>
        <div className="initial-page-content">
          <div className="logo-center">
            <img src="/logoicon.png" alt="FOZZIL" />
          </div>
          <h1 className="title">Intelligence At Your Command!</h1>
        </div>
        <div className="chat-input-wrapper initial-page-input-wrapper">
          <form
            className="chat-input-container initial-page-input-container"
            onSubmit={handleSubmit}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              paddingRight: 0,
            }}
          >
            {/* Tools and Attachment Buttons (left side) */}
            <div
              className="action-buttons"
              onMouseEnter={() => setShowToolsDropdown(true)}
              onMouseLeave={() => {
                setTimeout(() => {
                  if (!toolsDropdownHover) setShowToolsDropdown(false);
                }, 80);
              }}
              style={{ position: "absolute", left: 24, bottom: 20, zIndex: 10 }}
            >
              <button type="button" className="attachment-button" tabIndex={0}>
                {(FaPlus as any)()}
                <span className="attachment-tooltip">File upload Max 10mb</span>
              </button>
              <button
                ref={toolsButtonRef}
                type="button"
                onClick={() => setShowToolsDropdown((v) => !v)}
                className={showToolsDropdown ? "active" : ""}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"
                    fill="currentColor"
                  />
                </svg>
                <span>Tools</span>
              </button>
              {renderToolsDropdown()}
            </div>
            <textarea
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Command FOZZIL"
              className="chat-input"
              rows={1}
              style={{ paddingRight: 48, paddingLeft: 120 }}
            />
            {/* Mic Button aligned to the right of the input */}
            {input.trim() === "" ? (
              <button
                type="button"
                className="mic-button initial-page-mic-button"
                tabIndex={0}
                style={{
                  position: "absolute",
                  right: 24,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  padding: 0,
                  height: 32,
                  width: 32,
                  color: "#fff",
                  zIndex: 3,
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 15C13.6569 15 15 13.6569 15 12V7C15 5.34315 13.6569 4 12 4C10.3431 4 9 5.34315 9 7V12C9 13.6569 10.3431 15 12 15Z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M19 12V11C19 7.68629 16.3137 5 13 5H11C7.68629 5 5 7.68629 5 11V12"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 19H16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 15V19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            ) : (
              <button
                type="submit"
                className="mic-button initial-page-mic-button"
                tabIndex={0}
                style={{
                  position: "absolute",
                  right: 24,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  padding: 0,
                  height: 32,
                  width: 32,
                  color: "#fff",
                  zIndex: 3,
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5 12h14M12 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </form>
        </div>
      </>
    );
  };

  const renderToolsDropdown = () => {
    if (!showToolsDropdown) return null;
    // Find the button position for absolute placement
    const button = toolsButtonRef.current;
    let style: React.CSSProperties = {};
    if (button) {
      const rect = button.getBoundingClientRect();
      style = {
        position: "absolute",
        left: rect.left + window.scrollX,
        top: rect.top + window.scrollY - 180, // adjust as needed for dropdown height
        minWidth: rect.width,
        zIndex: 9999,
        overflow: "visible",
      };
    }
    const dropdown = (
      <div
        id="tools-dropdown-menu"
        className="tools-dropdown-menu tools-dropdown-menu-top"
        style={style}
        onMouseEnter={() => setToolsDropdownHover(true)}
        onMouseLeave={() => {
          setToolsDropdownHover(false);
          setTimeout(() => {
            setShowToolsDropdown(false);
          }, 80);
        }}
      >
        <button
          onClick={() => {
            handleAction("translate");
            setShowToolsDropdown(false);
          }}
          className={selectedAction === "translate" ? "active" : ""}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12.87 15.07L10.33 12.56L10.36 12.53C12.1 10.59 13.34 8.36 14.07 6H17V4H10V2H8V4H1V6H12.17C11.5 7.92 10.44 9.75 9 11.35C8.07 10.32 7.3 9.19 6.69 8H4.69C5.42 9.63 6.42 11.17 7.67 12.56L2.58 17.58L4 19L9 14L12.11 17.11L12.87 15.07ZM18.5 10H16.5L12 22H14L15.12 19H19.87L21 22H23L18.5 10ZM15.88 17L17.5 12.67L19.12 17H15.88Z"
              fill="currentColor"
            />
          </svg>
          <span>Adaptive Response</span>
        </button>
        <button
          onClick={() => {
            handleAction("improve");
            setShowToolsDropdown(false);
          }}
          className={selectedAction === "improve" ? "active" : ""}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2L2 7L12 12L22 7L12 2Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 17L12 22L22 17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 12L12 17L22 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Improve</span>
        </button>

        <button
          onClick={() => {
            handleAction("image-generation");
            setShowToolsDropdown(false);
          }}
          className={selectedAction === "deep-search" ? "active" : ""}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM17 17H7V7H17V17ZM13.5 15.5L11 12.51L8.5 15.5L7 13.5L10 10.5L13.5 15.5Z"
              fill="currentColor"
            />
          </svg>
          <span>Deep Search</span>
        </button>
        <button
          onClick={() => {
            handleAction("image-generation");
            setShowToolsDropdown(false);
          }}
          className={selectedAction === "image-generation" ? "active" : ""}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM17 17H7V7H17V17ZM13.5 15.5L11 12.51L8.5 15.5L7 13.5L10 10.5L13.5 15.5Z"
              fill="currentColor"
            />
          </svg>
          <span>Image Generation</span>
        </button>
        <button
          onClick={() => {
            handleAction("image-to-text");
            setShowToolsDropdown(false);
          }}
          className={selectedAction === "image-to-text" ? "active" : ""}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19ZM17 17H7V7H17V17ZM13.5 15.5L11 12.51L8.5 15.5L7 13.5L10 10.5L13.5 15.5Z"
              fill="currentColor"
            />
          </svg>
          <span>Image to Text</span>
        </button>
      </div>
    );
    return createPortal(dropdown, document.body);
  };

  const renderFeedbackModal = () => {
    if (!showFeedbackModal) return null;

    return (
      <>
        <div
          className="feedback-modal-overlay"
          onClick={() => setShowFeedbackModal(false)}
        />
        <div className="feedback-modal">
          <h3>What was the issue with this response?</h3>
          <select
            value={selectedIssue}
            onChange={(e) => setSelectedIssue(e.target.value)}
          >
            <option value="">Select an issue</option>
            {FEEDBACK_ISSUES.map((issue) => (
              <option key={issue.id} value={issue.id}>
                {issue.label}
              </option>
            ))}
          </select>
          <textarea
            placeholder="Please provide additional details..."
            value={feedbackDetails}
            onChange={(e) => setFeedbackDetails(e.target.value)}
          />
          <div className="feedback-modal-buttons">
            <button
              className="cancel"
              onClick={() => setShowFeedbackModal(false)}
            >
              Cancel
            </button>
            <button
              className="submit"
              onClick={handleFeedbackSubmit}
              disabled={!selectedIssue}
            >
              Submit Feedback
            </button>
          </div>
        </div>
      </>
    );
  };

  const renderMessage = (message: Message, index: number) => (
    <div key={index} className={`message ${message.role}`}>
      <div className="message-content">{message.content}</div>
      <div className="message-footer" style={{ justifyContent: "flex-end" }}>
        <div className="message-actions" style={{ marginLeft: "auto" }}>
          <button
            onClick={() => handleRating(index, "like")}
            className={message.rating === "like" ? "active" : ""}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.5 22H18C18.55 22 19 21.55 19 21V12C19 11.45 18.55 11 18 11H12.5L13.8 6.55C13.91 6.22 13.78 5.85 13.5 5.69C13.34 5.6 13.17 5.56 13 5.56C12.74 5.56 12.49 5.67 12.31 5.86L6.7 12H2V21C2 21.55 2.45 22 3 22H9.5ZM21 11H23V3H21V11Z"
                fill="currentColor"
              />
            </svg>
          </button>
          <button
            onClick={() => handleRating(index, "dislike")}
            className={message.rating === "dislike" ? "active" : ""}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14.5 2H6C5.45 2 5 2.45 5 3V12C5 12.55 5.45 13 6 13H11.5L10.2 17.45C10.09 17.78 10.22 18.15 10.5 18.31C10.66 18.4 10.83 18.44 11 18.44C11.26 18.44 11.51 18.33 11.69 18.14L17.3 12H22V3C22 2.45 21.55 2 21 2H14.5ZM3 13H1V21H3V13Z"
                fill="currentColor"
              />
            </svg>
          </button>
          {message.role === "user" && (
            <button onClick={() => handleAction("edit", index)}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C21.1 6.65 21.1 6.02 20.71 5.63L18.37 3.29C17.98 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          )}
          <button
            onClick={() => navigator.clipboard.writeText(message.content)}
            title="Copy"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="9"
                y="9"
                width="13"
                height="13"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <rect
                x="3"
                y="3"
                width="13"
                height="13"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </button>
          <button onClick={() => handleAction("restart")}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 5V1L7 6L12 11V7C15.31 7 18 9.69 18 13C18 16.31 15.31 19 12 19C8.69 19 6 16.31 6 13H4C4 17.42 7.58 21 12 21C16.42 21 20 17.42 20 13C20 8.58 16.42 5 12 5Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="chatbot-container">
      <div className={`chatbot-sidebar pillar`}>
        <div
          className="logo"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          <img src="/FOZZIL_ICON.png" alt="FOZZIL" />
        </div>
        {/* Remove sidebar-close-button for desktop */}
        {/* Removed sidebar-close-button for all views */}

        {messages.length === 0 && currentChatIndex === null ? (
          <div className="main-menu-sidebar">
            <div className="main-menu-title">Main Menu</div>
            <ul className="main-menu-list">
              <li
                onClick={() => {
                  setOpenMenuPopup("Settings");
                  setSettingsSection("Account");
                }}
                style={{ cursor: "pointer" }}
              >
                <span className="main-menu-icon">
                  {/* user icon */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M21 22V20C21 17.7909 19.2091 16 17 16H7C4.79086 16 3 17.7909 3 20V22"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="main-menu-text">Profile</span>
              </li>
              <li
                onClick={() => setOpenMenuPopup("Preferences")}
                style={{ cursor: "pointer" }}
              >
                <span className="main-menu-icon">
                  {/* preferences icon */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="3"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M19.4 15A1.65 1.65 0 0 0 21 13.35V10.65A1.65 1.65 0 0 0 19.4 9M4.6 9A1.65 1.65 0 0 0 3 10.65v2.7A1.65 1.65 0 0 0 4.6 15M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="main-menu-text">Preferences</span>
              </li>
              <li
                onClick={() => setOpenMenuPopup("Saved Items")}
                style={{ cursor: "pointer" }}
              >
                <span className="main-menu-icon">
                  {/* saved items icon */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="18"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M8 7H16M8 11H16M8 15H13"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="main-menu-text">Saved Items</span>
              </li>
              <li
                onClick={() => setOpenMenuPopup("Settings")}
                style={{ cursor: "pointer" }}
              >
                <span className="main-menu-icon">
                  {/* settings icon */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M19.4 15A1.65 1.65 0 0 0 21 13.35V10.65A1.65 1.65 0 0 0 19.4 9M4.6 9A1.65 1.65 0 0 0 3 10.65v2.7A1.65 1.65 0 0 0 4.6 15M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="main-menu-text">Settings</span>
              </li>
            </ul>
          </div>
        ) : (
          <>
            {activeView === "main" ? (
              <div className="main-menu-sidebar">
                <div className="main-menu-title">Main Menu</div>
                <ul className="main-menu-list">
                  <li
                    onClick={() => {
                      setOpenMenuPopup("Settings");
                      setSettingsSection("Account");
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="main-menu-icon">
                      {/* user icon */}
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M21 22V20C21 17.7909 19.2091 16 17 16H7C4.79086 16 3 17.7909 3 20V22"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="main-menu-text">Profile</span>
                  </li>
                  <li
                    onClick={() => setOpenMenuPopup("Preferences")}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="main-menu-icon">
                      {/* preferences icon */}
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="3"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M19.4 15A1.65 1.65 0 0 0 21 13.35V10.65A1.65 1.65 0 0 0 19.4 9M4.6 9A1.65 1.65 0 0 0 3 10.65v2.7A1.65 1.65 0 0 0 4.6 15M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <span className="main-menu-text">Preferences</span>
                  </li>
                  <li
                    onClick={() => setOpenMenuPopup("Saved Items")}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="main-menu-icon">
                      {/* saved items icon */}
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect
                          x="3"
                          y="3"
                          width="18"
                          height="18"
                          rx="2"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M8 7H16M8 11H16M8 15H13"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <span className="main-menu-text">Saved Items</span>
                  </li>
                  <li
                    onClick={() => setOpenMenuPopup("Settings")}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="main-menu-icon">
                      {/* settings icon */}
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M19.4 15A1.65 1.65 0 0 0 21 13.35V10.65A1.65 1.65 0 0 0 19.4 9M4.6 9A1.65 1.65 0 0 0 3 10.65v2.7A1.65 1.65 0 0 0 4.6 15M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <span className="main-menu-text">Settings</span>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <div className="sidebar-actions">
                  <button onClick={startNewChat}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12 5L12 19"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M19 12L5 12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    New Chat
                  </button>
                  <button onClick={toggleSearch}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Search
                  </button>
                </div>

                {isSearching && (
                  <div className="search-container">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      placeholder="Search conversations..."
                      className="search-input"
                    />
                  </div>
                )}

                <div className="sidebar-section">
                  <div className="sidebar-section-title">History</div>
                  <div className="history-section">
                    {chatHistory.length === 0 ? (
                      <div className="no-history">No conversations</div>
                    ) : (
                      <>
                        {chatHistory.slice(0, 4).map((chat, index) => (
                          <div
                            key={index}
                            className={`sidebar-item ${
                              currentChatIndex === index ? "active" : ""
                            }`}
                            onClick={() => selectChat(index)}
                          >
                            <div className="history-item-content">
                              <div className="history-item-title">
                                {chat.title}
                              </div>
                            </div>
                          </div>
                        ))}
                        {chatHistory.length > 4 && (
                          <button
                            className="see-all-history-btn"
                            onClick={() => setShowAllHistory(true)}
                          >
                            See All
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}
        <div className="view-toggle-container">
          <button
            className={`view-toggle-button ${
              activeView === "history" ? "active" : ""
            }`}
            onClick={() => setActiveView("history")}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 8V12L14.5 14.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.63464 18.3654C2.76159 15.4923 2.76159 10.8076 5.63464 7.93456C8.50769 5.06151 13.1924 5.06151 16.0654 7.93456C18.9385 10.8076 18.9385 15.4923 16.0654 18.3654C13.1924 21.2384 8.50769 21.2384 5.63464 18.3654Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <span style={{ marginLeft: "6px" }}>History</span>
          </button>
          <button
            className={`view-toggle-button ${
              (activeView as View) === "main" ? "active" : ""
            }`}
            onClick={() => setActiveView("main")}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 12H19"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 5L12 19"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span style={{ marginLeft: "6px" }}>Main</span>
          </button>
        </div>

        {/* Sidebar bottom section, only visible on sidebar hover (pillar mode) */}
        <div className="sidebar-bottom-section">
          <a
            className="upgrade-plan-btn"
            href="https://www.fozzil.in/products/pricing"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="upgrade-icon">
              {/* Rocket icon */}
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 16.5L8.5 15.5L20.5 3.5C21.0523 2.94772 21.0523 2.05228 20.5 1.5C19.9477 0.947715 19.0523 0.947715 18.5 1.5L6.5 13.5L5.5 20.5L2 16.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="7.5" cy="17.5" r="1.5" fill="currentColor" />
              </svg>
            </span>
            <span className="upgrade-text">
              <strong>Upgrade plan</strong>
              <span className="upgrade-desc">
                Boost productivity & creativity with more access.
              </span>
            </span>
            <span className="upgrade-arrow">
              {/* Right arrow icon */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 6L15 12L9 18"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>
          <div className="help-dropdown" style={{ position: "relative" }}>
            <button
              className="help-btn"
              onClick={() => setHelpDropdownOpen((v) => !v)}
            >
              <span className="help-icon">
                {/* Help icon */}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M9.09 9C9.325 8.331 9.885 7.5 12 7.5C14.115 7.5 14.675 8.331 14.91 9C15.145 9.669 14.5 10.5 12 10.5C9.5 10.5 8.855 11.331 9.09 12C9.325 12.669 9.885 13.5 12 13.5C14.115 13.5 14.675 12.669 14.91 12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="17" r="1" fill="currentColor" />
                </svg>
              </span>
              <span className="help-text">Help</span>
              <span className="help-arrow">{helpDropdownOpen ? "▲" : "▼"}</span>
            </button>
            {helpDropdownOpen && (
              <div className="help-menu">
                <a
                  className="help-menu-item"
                  href="https://www.fozzil.in/coming-soon"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setHelpDropdownOpen(false)}
                >
                  Help Center
                </a>
                <a
                  className="help-menu-item"
                  href="https://www.fozzil.in/coming-soon"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setHelpDropdownOpen(false)}
                >
                  Release Notes
                </a>
                <a
                  className="help-menu-item"
                  href="https://www.fozzil.in/legal"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setHelpDropdownOpen(false)}
                >
                  Terms & Policies
                </a>
                <a
                  className="help-menu-item"
                  href="https://www.fozzil.in/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setHelpDropdownOpen(false)}
                >
                  Contact Us
                </a>
                <a
                  className="help-menu-item"
                  href="https://www.fozzil.in/coming-soon"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setHelpDropdownOpen(false)}
                >
                  Feedback
                </a>
              </div>
            )}
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span className="logout-icon">
              {/* Logout icon */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M16 17L21 12L16 7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M21 12H9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 19V5C5 3.89543 5.89543 3 7 3H12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="logout-text">Log out</span>
          </button>
        </div>
      </div>

      <div className="version-badge" onClick={toggleVersionDropdown}>
        <span>Version {selectedVersion}</span>
        <svg
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`dropdown-arrow ${showVersionDropdown ? "rotate-180" : ""}`}
          style={{ marginLeft: "6px", transition: "transform 0.2s ease" }}
        >
          <path
            d="M1 1L6 6L11 1"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
        {showVersionDropdown && (
          <div className="version-dropdown" style={{ width: "330px" }}>
            <div className="version-dropdown-header">
              <strong>Choose Model</strong>
            </div>
            <div
              className={`version-option ${
                selectedVersion === "FI 1.1" ? "active" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                selectVersion("FI 1.1");
              }}
            >
              <div className="version-title">FI 1.1</div>
              <div className="version-description">(For Daily tasks)</div>
            </div>
            <div
              className={`version-option ${
                selectedVersion === "FI 2.O" ? "active" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                selectVersion("FI 2.O");
              }}
            >
              <div className="version-title">FI 2.O</div>
              <div className="version-description">(For Advanced Reasoning & Execution)</div>
            </div>
            <div
              className={`version-option ${
                selectedVersion === "FI 2.4" ? "active" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                selectVersion("FI 2.4");
              }}
            >
              <div className="version-title">FI 2.4</div>
              <div className="version-description">(Greatest Of All Time)</div>
              <button 
                className="upgrade-button"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open("https://www.fozzil.in/products/pricing", "_blank");
                }}
              >
                Upgrade
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="chatbot-frame">
        {messages.length === 0 && currentChatIndex === null ? (
          renderInitialPage()
        ) : (
          <>
            <div className="chat-messages">
              {messages.map((message, index) => renderMessage(message, index))}
            </div>
            <div className="chat-input-wrapper">
              <form className="chat-input-container" onSubmit={handleSubmit}>
                <div
                  className="action-buttons"
                  onMouseEnter={() => setShowToolsDropdown(true)}
                  onMouseLeave={() => setShowToolsDropdown(false)}
                >
                  <button
                    type="button"
                    className="attachment-button"
                    tabIndex={0}
                  >
                    {(FaPlus as any)()}
                    <span className="attachment-tooltip">
                      File upload Max 10mb
                    </span>
                  </button>
                  <button
                    ref={toolsButtonRef}
                    type="button"
                    onClick={() => setShowToolsDropdown((v) => !v)}
                    className={showToolsDropdown ? "active" : ""}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"
                        fill="currentColor"
                      />
                    </svg>
                    <span>Tools</span>
                  </button>
                  {renderToolsDropdown()}
                </div>
                <textarea
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Command FOZZIL"
                  className="chat-input"
                  rows={1}
                />
                {/* Mic Button */}
                {input.trim() === "" ? (
                  <button
                    type="button"
                    className="mic-button"
                    tabIndex={0}
                    style={{
                      marginLeft: 8,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="9"
                        y="2"
                        width="6"
                        height="12"
                        rx="3"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M5 10V11C5 15 19 15 19 11V10"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M12 19V22"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M8 22H16"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="mic-button"
                    tabIndex={0}
                    style={{
                      marginLeft: 8,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5 12h14M12 5l7 7-7 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
                {/* <button type="button" className="attachment-button">
                  <FaPlus />
                </button> */}
              </form>
            </div>
          </>
        )}
      </div>
      {renderFeedbackModal()}
      {openMenuPopup === "Settings" && (
        <div
          className="main-menu-modal-overlay"
          onClick={() => setOpenMenuPopup(null)}
        >
          <div
            className="main-menu-modal settings-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="main-menu-header">
              <span>Settings</span>
              <button
                className="main-menu-close"
                onClick={() => setOpenMenuPopup(null)}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6 6L18 18"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <div className="settings-modal-content">
              <div className="settings-modal-nav">
                {SETTINGS_SECTIONS.map((section) => (
                  <div
                    key={section.key}
                    className={`settings-modal-nav-item${
                      settingsSection === section.key ? " selected" : ""
                    }`}
                    onClick={() => setSettingsSection(section.key)}
                  >
                    <span className="settings-modal-nav-icon">
                      {section.icon}
                    </span>
                    <span className="settings-modal-nav-label">
                      {section.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="settings-modal-panel">
                {settingsSection === "Account" && (
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 24 }}
                  >
                    <img
                      src={user?.imageUrl}
                      alt="Profile"
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        objectFit: "cover",
                        marginRight: 24,
                      }}
                    />
                    <div>
                      <div
                        style={{ fontWeight: 600, fontSize: 20, color: "#fff" }}
                      >
                        {user?.fullName || user?.username || "User"}
                      </div>
                      <div
                        style={{ fontSize: 15, color: "#aaa", marginTop: 4 }}
                      >
                        {user?.primaryEmailAddress?.emailAddress ||
                          user?.emailAddresses?.[0]?.emailAddress ||
                          ""}
                      </div>
                    </div>
                  </div>
                )}
                {settingsSection === "Appearance" && (
                  <div style={{ display: "flex", gap: 18, marginTop: 8 }}>
                    {["light", "dark", "system"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() =>
                          setTheme(opt as "light" | "dark" | "system")
                        }
                        style={{
                          padding: "14px 36px",
                          borderRadius: 16,
                          border:
                            theme === opt
                              ? "2px solid #237ef5"
                              : "1px solid #333",
                          background: theme === opt ? "#232323" : "transparent",
                          color: "#fff",
                          fontWeight: 600,
                          fontSize: 18,
                          marginRight: 12,
                          cursor: "pointer",
                          outline: "none",
                          boxShadow:
                            theme === opt
                              ? "0 2px 8px rgba(36, 126, 245, 0.08)"
                              : "none",
                        }}
                      >
                        {opt === "light" && (
                          <span style={{ marginRight: 8 }}>☀️</span>
                        )}
                        {opt === "dark" && (
                          <span style={{ marginRight: 8 }}>🌙</span>
                        )}
                        {opt === "system" && (
                          <span style={{ marginRight: 8 }}>🖥️</span>
                        )}
                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
                {settingsSection === "Data Controls" && (
                  <div style={{ width: "100%", color: "#fff" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 18,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16 }}>
                          Improve the Model
                        </div>
                        <div
                          style={{ fontSize: 13, color: "#aaa", maxWidth: 420 }}
                        >
                          By allowing your data to be used for training our
                          models, you help enhance your own experience and
                          improve the quality of the model for all users. We
                          take measures to ensure your privacy is protected
                          throughout the process.
                        </div>
                      </div>
                      <button
                        className={`toggle-btn${
                          improveModel ? " toggled" : ""
                        }`}
                        onClick={() => setImproveModel((v) => !v)}
                        aria-pressed={improveModel}
                        type="button"
                      >
                        <span className="toggle-slider" />
                      </button>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 18,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16 }}>
                          Personalize Fozzil with your conversation history{" "}
                          <span
                            style={{
                              fontSize: 11,
                              background: "#333",
                              color: "#fff",
                              borderRadius: 6,
                              padding: "2px 7px",
                              marginLeft: 6,
                            }}
                          >
                            beta
                          </span>
                        </div>
                        <div
                          style={{ fontSize: 13, color: "#aaa", maxWidth: 420 }}
                        >
                          Allow Fozzil to remember details from your previous
                          conversations. You can delete individual conversations
                          to forget the associated details. Temporary chats are
                          never stored.
                        </div>
                      </div>
                      <button
                        className={`toggle-btn${
                          personalizeGrok ? " toggled" : ""
                        }`}
                        onClick={() => setPersonalizeGrok((v) => !v)}
                        aria-pressed={personalizeGrok}
                        type="button"
                      >
                        <span className="toggle-slider" />
                      </button>
                    </div>
                    <div
                      style={{ borderTop: "1px solid #333", margin: "24px 0" }}
                    ></div>
                    <div
                      style={{
                        marginBottom: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          Export Account Data
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#fff",
                            marginBottom: 4,
                          }}
                        >
                          You can download all data associated with your account
                          below. This data includes everything stored in all
                          FOZZIL products.
                        </div>
                      </div>
                      <button
                        className="settings-action-btn"
                        onClick={() => alert("Export Account Data (TODO)")}
                      >
                        Export
                      </button>
                    </div>
                    <div
                      style={{
                        marginBottom: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          Delete All Conversations
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#fff",
                            marginBottom: 4,
                          }}
                        >
                          Delete all of your conversation data.
                        </div>
                      </div>
                      <button
                        className="settings-action-btn"
                        onClick={() => alert("Delete All Conversations (TODO)")}
                      >
                        Delete
                      </button>
                    </div>
                    <div
                      style={{
                        marginBottom: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          Delete Account
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#fff",
                            marginBottom: 4,
                          }}
                        >
                          Permanently delete your account and associated data
                          from the FOZZIL platform. Deletions are immediate and
                          cannot be undone.
                        </div>
                      </div>
                      <button
                        className="settings-action-btn"
                        style={{
                          background: "#2a0a0a",
                          border: "1px solid #a00",
                          color: "#fff",
                        }}
                        onClick={() => alert("Delete Account (TODO)")}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
                {settingsSection === "Connected Apps" && (
                  <div
                    style={{ color: "#fff", fontSize: "18px", fontWeight: 500 }}
                  >
                    Connected Apps (placeholder)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Restore sidebar-bottom-section */}
    </div>
  );
};

export default Chatbot;
