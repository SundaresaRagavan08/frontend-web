import { Header } from "@/components/layouts/Header";
import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";

export default function MainLayout() {

  const navi = useNavigate();
  useEffect(() => {
      const token = localStorage.getItem("token");
      if (!token) {
        navi("/");
      }
    }, []);


  return (
    <div>
      <Header />
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
