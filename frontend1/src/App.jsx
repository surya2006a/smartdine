import { AuthProvider }         from "./context/AuthContext";
import { SocketProvider }       from "./context/SocketContext";
import { CartProvider }         from "./context/CartContext";
import { NotificationProvider } from "./context/NotificationContext";
import AppRouter                from "./routes/AppRouter";
import { Toaster }              from "sonner";

// Context order matters:
// AuthProvider must be outermost — Cart and Notifications depend on auth state
// SocketProvider sits inside AuthProvider for JWT-based connection lifecycle
const App = () => (
  <AuthProvider>
    <SocketProvider>
      <CartProvider>
        <NotificationProvider>
          <AppRouter />
          <Toaster position="top-right" richColors closeButton />
        </NotificationProvider>
      </CartProvider>
    </SocketProvider>
  </AuthProvider>
);

export default App;
