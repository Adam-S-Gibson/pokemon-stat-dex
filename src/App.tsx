import { Route, Routes } from "react-router";
import { DetailPage } from "@/components/DetailPage";
import { HomePage } from "@/components/HomePage";
import { NotFoundPage } from "@/components/NotFoundPage";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import "@/index.css";

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pokemon/:id" element={<DetailPage />} />
        <Route path="/pokemon/:id/:form" element={<DetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
