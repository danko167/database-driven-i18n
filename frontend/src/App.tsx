import { Navigate, Route, Routes } from "react-router";
import { Container } from "@mantine/core";
import Navigation from "./components/Navigation";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import { useTranslation } from "./context/useTranslation";

function NotFound() {
  const { t } = useTranslation();
  return <div>{t("app.not_found", "Not found")}</div>;
}

export default function App() {
  return (
    <>
      <Navigation />

      <Container size="xl" py="md">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />

          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Container>
    </>
  );
}
