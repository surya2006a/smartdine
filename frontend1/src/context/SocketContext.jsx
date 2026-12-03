import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "./AuthContext";
import { getSocketUrl } from "../utils/socketUrl";
import { socketLog } from "../utils/socketLogger";
import { TOKEN_REFRESHED_EVENT } from "../utils/tokenEvents";

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const { user, isLoading } = useContext(AuthContext);
    const socketRef           = useRef(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (isLoading || !user) {
            if (socketRef.current) {
                socketRef.current.removeAllListeners();
                socketRef.current.disconnect();
                socketRef.current = null;
                setIsConnected(false);
            }
            return;
        }

        const token = localStorage.getItem("accessToken");
        if (!token) return;

        const socket = io(getSocketUrl(), {
            auth: { token },
            transports: ["websocket", "polling"],
            reconnection: true,
        });

        socketRef.current = socket;

        const onConnect = () => {
            setIsConnected(true);
            socketLog("Socket Connected");
        };

        const onDisconnect = () => {
            setIsConnected(false);
            socketLog("Socket Disconnected");
        };

        const onReconnectAttempt = () => {
            socketLog("Socket Reconnecting");
        };

        const onConnectError = (err) => {
            socketLog("Socket Error", err.message);
        };

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.io.on("reconnect_attempt", onReconnectAttempt);
        socket.on("connect_error", onConnectError);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.io.off("reconnect_attempt", onReconnectAttempt);
            socket.off("connect_error", onConnectError);
            socket.removeAllListeners();
            socket.disconnect();
            socketRef.current = null;
            setIsConnected(false);
        };
    }, [user?._id, isLoading]);

    useEffect(() => {
        const handleTokenRefresh = () => {
            const socket = socketRef.current;
            if (!socket) return;

            const token = localStorage.getItem("accessToken");
            if (!token) return;

            socket.auth = { token };
            if (socket.connected) {
                socket.disconnect();
                socket.connect();
            }
        };

        window.addEventListener(TOKEN_REFRESHED_EVENT, handleTokenRefresh);
        return () => window.removeEventListener(TOKEN_REFRESHED_EVENT, handleTokenRefresh);
    }, []);

    const subscribe = useCallback((event, handler) => {
        const socket = socketRef.current;
        if (!socket) return () => {};

        socket.off(event, handler);
        socket.on(event, handler);

        return () => {
            socket.off(event, handler);
        };
    }, [isConnected, user?._id]);

    return (
        <SocketContext.Provider value={{ subscribe, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};
