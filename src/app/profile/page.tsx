"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PageWrapper from "@/core/layout/PageWrapper";
import { changePassword, deleteAccount, getProfile, updateProfile } from "@/core/auth/api";
import { useRequireAuth } from "@/core/auth/useRequireAuth";
import { useInvalidateCurrentUser } from "@/core/auth/useAuth";

const input = "w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-primaryColor focus:outline-none";
const card = "rounded-xl border border-gray-100 bg-white p-6 shadow-sm";
const button =
  "rounded-md bg-primaryColor px-4 py-2 text-sm font-semibold text-white hover:bg-primaryColor/90 disabled:opacity-50";

function errorText(e: unknown) {
  return e instanceof Error ? e.message : "Bir hata oluştu";
}

export default function ProfilePage() {
  const { isReady } = useRequireAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const invalidateUser = useInvalidateCurrentUser();

  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: getProfile, enabled: isReady });

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPassword2, setNewPassword2] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setEmail(profile.email);
    }
  }, [profile]);

  const emailChanged = !!profile && email.trim().toLowerCase() !== profile.email.toLowerCase();

  const save = useMutation({
    mutationFn: () =>
      updateProfile({ displayName, email, currentPassword: emailChanged ? emailPassword : undefined }),
    onSuccess: (p) => {
      queryClient.setQueryData(["profile"], p);
      invalidateUser();
      setEmailPassword("");
      setSavedMsg("Bilgilerin kaydedildi.");
    },
  });

  const password = useMutation({
    mutationFn: () => changePassword(currentPassword, newPassword),
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setNewPassword2("");
      setPwMsg("Şifren değiştirildi.");
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteAccount(deletePassword),
    onSuccess: () => {
      queryClient.clear();
      router.push("/");
    },
  });

  if (!isReady || !profile) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  const pwMismatch = newPassword2.length > 0 && newPassword !== newPassword2;

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto max-w-2xl space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-headingColor">Profilim</h1>
            <p className="mt-2 text-sm text-contentColor">
              Kişisel bilgilerin yalnızca bu uygulamanın veritabanında tutulur: ad, e-posta, şifrenin geri
              çözülemeyen özeti (BCrypt) ve kayıt tarihi. Çalışma istatistiklerin Panel&apos;de.
              {profile.createdAt && <> Kayıt tarihi: {new Date(profile.createdAt).toLocaleDateString("tr-TR")}.</>}
            </p>
          </div>

          <form
            className={`${card} space-y-4`}
            onSubmit={(e) => {
              e.preventDefault();
              setSavedMsg(null);
              save.mutate();
            }}
          >
            <h2 className="text-lg font-bold text-headingColor">Kişisel bilgiler</h2>
            <label className="block text-sm font-semibold text-headingColor">
              Ad Soyad
              <input className={`${input} mt-1`} value={displayName} onChange={(e) => setDisplayName(e.target.value)} minLength={2} maxLength={100} required />
            </label>
            <label className="block text-sm font-semibold text-headingColor">
              E-posta
              <input className={`${input} mt-1`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            {emailChanged && (
              <label className="block text-sm font-semibold text-headingColor">
                E-postayı değiştirmek için mevcut şifren
                <input className={`${input} mt-1`} type="password" value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} required />
              </label>
            )}
            <div className="flex items-center gap-3">
              <button type="submit" className={button} disabled={save.isPending}>
                {save.isPending ? "Kaydediliyor..." : "Kaydet"}
              </button>
              {save.isError && <span className="text-sm text-secondaryColor3">{errorText(save.error)}</span>}
              {savedMsg && !save.isError && <span className="text-sm text-green-700">{savedMsg}</span>}
            </div>
          </form>

          <form
            className={`${card} space-y-4`}
            onSubmit={(e) => {
              e.preventDefault();
              setPwMsg(null);
              if (!pwMismatch) password.mutate();
            }}
          >
            <h2 className="text-lg font-bold text-headingColor">Şifre değiştir</h2>
            <input className={input} type="password" placeholder="Mevcut şifre" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            <input className={input} type="password" placeholder="Yeni şifre (en az 8 karakter)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} required />
            <input className={input} type="password" placeholder="Yeni şifre (tekrar)" value={newPassword2} onChange={(e) => setNewPassword2(e.target.value)} minLength={8} required />
            {pwMismatch && <p className="text-sm text-secondaryColor3">Yeni şifreler aynı değil.</p>}
            <div className="flex items-center gap-3">
              <button type="submit" className={button} disabled={password.isPending || pwMismatch}>
                Şifreyi değiştir
              </button>
              {password.isError && <span className="text-sm text-secondaryColor3">{errorText(password.error)}</span>}
              {pwMsg && !password.isError && <span className="text-sm text-green-700">{pwMsg}</span>}
            </div>
          </form>

          <form
            className={`${card} space-y-4 border-red-100`}
            onSubmit={(e) => {
              e.preventDefault();
              if (window.confirm("Hesabın ve tüm çalışma geçmişin kalıcı olarak silinecek. Emin misin?")) {
                remove.mutate();
              }
            }}
          >
            <h2 className="text-lg font-bold text-secondaryColor3">Hesabı sil</h2>
            <p className="text-sm text-contentColor">
              Hesabın, ilerleme ve hata analizi verilerin kalıcı olarak silinir. Eklediğin PDF kaynakları diğer
              kullanıcılar için kalır ama artık sana bağlı olmaz.
            </p>
            <input className={input} type="password" placeholder="Mevcut şifre" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required />
            <div className="flex items-center gap-3">
              <button type="submit" disabled={remove.isPending} className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
                Hesabımı sil
              </button>
              {remove.isError && <span className="text-sm text-secondaryColor3">{errorText(remove.error)}</span>}
            </div>
          </form>
        </div>
      </section>
    </PageWrapper>
  );
}
