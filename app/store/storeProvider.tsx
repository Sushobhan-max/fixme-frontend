"use client";

import { Provider } from "react-redux";
import { persistor, store } from "./store";
import { AuthInitializer } from "@/components/widgets/AuthInitializer";
import { PersistGate } from "redux-persist/integration/react";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
    return <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
            {children}
            <AuthInitializer />
        </PersistGate>
    </Provider>
}
