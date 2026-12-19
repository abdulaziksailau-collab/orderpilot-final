"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

type Role = "client" | "company";

const AUTH_STORAGE_KEY = "orderpilot_auth_user_v1";

interface WorkspaceModalProps {
  buttonLabel?: string;
  buttonClassName?: string;
}

export default function WorkspaceModal({
  buttonLabel = "Sign in",
  buttonClassName,
}: WorkspaceModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("client");
  const [error, setError] = useState("");

  const finishAuth = (user: {
    name: string;
    email: string;
    role: Role;
    companyId?: string;
  }) => {
    setError("");
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Игнорируем ошибку записи localStorage
    }
    setOpen(false);
    router.push("/workspace");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Введите корректный email");
      return;
    }
    if (password.trim().length < 4) {
      setError("Пароль должен быть не короче 4 символов");
      return;
    }

    const displayName =
      name.trim() ||
      cleanEmail.split("@")[0] ||
      (role === "client" ? "Клиент" : "Компания");

    finishAuth({
      name: displayName,
      email: cleanEmail,
      role,
      companyId: role === "company" ? "comp-1" : undefined,
    });
  };

  const handleDemo = (demoRole: Role) => {
    if (demoRole === "client") {
      finishAuth({
        name: "Демо-Клиент",
        email: "client@orderpilot.demo",
        role: "client",
      });
    } else {
      finishAuth({
        name: "Жихаз Шебері · Атырау",
        email: "company@orderpilot.demo",
        role: "company",
        companyId: "comp-1",
      });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className={
          buttonClassName ||
          "rounded-xl border border-violet-500/40 bg-violet-600/20 px-4 py-2 text-sm font-semibold text-violet-200 transition hover:bg-violet-600 hover:text-white cursor-pointer"
        }
      >
        {buttonLabel}
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-violet-500/30 bg-[#111421] p-6 text-white shadow-2xl space-y-4 my-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">
                  {mode === "login"
                    ? "Вход в OrderPilot"
                    : "Регистрация в OrderPilot"}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  После входа откроется рабочее пространство `/workspace`.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть окно"
                className="rounded-lg px-2.5 py-1 text-sm text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-lg py-2 font-semibold cursor-pointer ${
                  mode === "login"
                    ? "bg-violet-600 text-white"
                    : "border border-white/10 bg-white/[0.03] text-zinc-300"
                }`}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-lg py-2 font-semibold cursor-pointer ${
                  mode === "register"
                    ? "bg-violet-600 text-white"
                    : "border border-white/10 bg-white/[0.03] text-zinc-300"
                }`}
              >
                Регистрация
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              {mode === "register" && (
                <label className="block space-y-1">
                  <span className="text-zinc-400">Имя или название компании</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например: Айбек или Sweet Atelier"
                    className="w-full rounded-lg border border-white/10 bg-[#080a12] px-3 py-2 text-white outline-none focus:border-violet-500"
                  />
                </label>
              )}

              <label className="block space-y-1">
                <span className="text-zinc-400">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-white/10 bg-[#080a12] px-3 py-2 text-white outline-none focus:border-violet-500"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-zinc-400">Пароль</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 4 символа"
                  className="w-full rounded-lg border border-white/10 bg-[#080a12] px-3 py-2 text-white outline-none focus:border-violet-500"
                />
              </label>

              <div className="space-y-1">
                <span className="text-zinc-400">Войти как</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("client")}
                    className={`rounded-lg py-2 font-medium cursor-pointer ${
                      role === "client"
                        ? "bg-violet-600 text-white"
                        : "border border-white/10 bg-[#080a12] text-zinc-300"
                    }`}
                  >
                    Клиент
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("company")}
                    className={`rounded-lg py-2 font-medium cursor-pointer ${
                      role === "company"
                        ? "bg-violet-600 text-white"
                        : "border border-white/10 bg-[#080a12] text-zinc-300"
                    }`}
                  >
                    Компания
                  </button>
                </div>
              </div>

              {error && <div className="text-rose-400 font-medium">{error}</div>}

              <button
                type="submit"
                className="w-full rounded-lg bg-violet-600 py-2.5 font-semibold text-white transition hover:bg-violet-500 cursor-pointer"
              >
                {mode === "login"
                  ? "Войти и перейти в Workspace"
                  : "Создать аккаунт и войти"}
              </button>
            </form>

            <div className="border-t border-white/10 pt-3 space-y-2 text-xs">
              <div className="text-zinc-400">Быстрый демо-вход:</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemo("client")}
                  className="rounded-lg border border-white/10 bg-white/[0.03] py-2 font-semibold hover:border-violet-500 cursor-pointer"
                >
                  Демо: Клиент
                </button>
                <button
                  type="button"
                  onClick={() => handleDemo("company")}
                  className="rounded-lg border border-white/10 bg-white/[0.03] py-2 font-semibold hover:border-violet-500 cursor-pointer"
                >
                  Демо: Компания
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}