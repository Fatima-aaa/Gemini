import React, { useState, useEffect, useRef } from 'react'; // Import useRef
import './Main.css';
import { assets } from '../../assets/assets';
import { GoogleGenerativeAI } from '@google/generative-ai'; 

const Main = () => {
    // State for Gemini integration
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // New state for chat history
    const [chatHistory, setChatHistory] = useState([]);
    // State to hold the chat session object
    const [chat, setChat] = useState(null);

    // Create a ref for the chat display container
    const chatDisplayRef = useRef(null);

    // Access your API key (ensure you've set it up in .env as VITE_GEMINI_API_KEY for Vite)
    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY; // Correct for Vite

    // Initialize the Generative Model and start a chat session
    useEffect(() => {
        if (!API_KEY) {
            setError("API Key not found. Please set VITE_GEMINI_API_KEY in your .env file.");
            return;
        }

        const initializeChat = async () => {
            try {
                const genAI = new GoogleGenerativeAI(API_KEY);
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Recommended for speed

                const newChat = model.startChat({
                    history: [],
                });
                setChat(newChat);
            } catch (err) {
                console.error("Error initializing Gemini chat:", err);
                setError("Failed to initialize chat. Check API key and network.");
            }
        };

        if (!chat) {
            initializeChat();
        }
    }, [API_KEY, chat]);

    // Effect to scroll to the bottom of the chat display whenever chatHistory changes
    useEffect(() => {
        if (chatDisplayRef.current) {
            chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
        }
    }, [chatHistory]); // Depend on chatHistory

    const onSent = async () => {
        setLoading(true);
        setError('');

        if (!API_KEY) {
            setError("API Key not found. Please set VITE_GEMINI_API_KEY in your .env file.");
            setLoading(false);
            return;
        }

        if (!chat) {
            setError("Chat model not initialized yet. Please wait a moment or refresh.");
            setLoading(false);
            return;
        }

        const userPrompt = input.trim();
        if (!userPrompt) {
            setError("Please enter a prompt.");
            setLoading(false);
            return;
        }

        // Add user's message to chat history immediately for display
        setChatHistory(prevHistory => [...prevHistory, { role: 'user', parts: [{ text: userPrompt }] }]);
        setInput(''); // Clear input after adding to history

        try {
            const result = await chat.sendMessage(userPrompt);
            const textResponse = await result.response.text();

            // Add model's response to chat history
            setChatHistory(prevHistory => [...prevHistory, { role: 'model', parts: [{ text: textResponse }] }]);

        } catch (err) {
            console.error("Error generating content:", err);
            setError("Failed to generate response. Please try again. Check your API key and network connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !loading && input.trim()) {
            onSent();
        }
    };

    return (
        <div className='main'>
            <div className="nav">
                <p>Gemini</p>
                <img src={assets.myuser} alt="user" />
            </div>
            <div className="main-container">
                {/* Conditional rendering based on chat history presence */}
                {chatHistory.length > 0 ? (
                    <div className="chat-display" ref={chatDisplayRef}> {/* Apply the ref here */}
                        {chatHistory.map((msg, index) => (
                            <div key={index} className={`chat-message ${msg.role}`}>
                                <p style={{ whiteSpace: 'pre-wrap' }}>{msg.parts[0].text}</p>
                                 <img className='chat-img'
                                    src={msg.role === 'user' ? assets.myuser : assets.gemini_icon}
                                    alt={`${msg.role} icon`}
                                />
                            </div>
                        ))}
                        {loading && (
                            <div className="chat-message model loading">
                                <img src={assets.gemini_icon} alt="gemini icon" />
                            </div>
                        )}
                        {error && <p className="error-message">{error}</p>}
                    </div>
                ) : (
                    <>
                        <div className="greet">
                            <p><span>Hello, Fatima</span></p>
                            <p>How can I help you today?</p>
                        </div>
                        <div className="cards">
                            <div className="card">
                                <p>Explain AI like I’m 10.</p>
                                <img src={assets.bulb_icon} alt="bulb icon" />
                            </div>
                            <div className="card">
                                <p>Invent a new ice cream flavor.</p>
                                <img src={assets.bulb_icon} alt="bulb icon" />
                            </div>
                            <div className="card">
                                <p>Describe a sunset on Mars.</p>
                                <img src={assets.bulb_icon} alt="bulb icon" />
                            </div>
                        </div>
                    </>
                )}

                <div className="main-bottom">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder='What do you want to know?'
                            className='shimmer'
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            disabled={loading}
                        />
                        <div>
                            <img src={assets.gallery_icon} alt="gallery icon" />
                            <img src={assets.mic_icon} alt="mic icon" />
                            {/* Only show send icon if there's input and not loading */}
                            {input && !loading ? (
                                <img src={assets.send_icon} alt="send icon" onClick={onSent} className='send-icon' />
                            ) : null}
                        </div>
                    </div>
                    <p className="bottom-info">
                        Gemini is a large multimodal model that can accept images and text as input and generate text as output.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Main;