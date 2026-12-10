import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bot, LockKeyhole, Mail } from "lucide-react";
import { toast } from "react-toastify";
import { login } from "../store/slices/authSlice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      toast.success("Signed in successfully");
      navigate("/chat");
    } else {
      toast.error(result.payload || "Unable to sign in");
    }
  };

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  return (
    <main className="grid min-h-screen bg-[#171a2d] lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden flex-col justify-between bg-[#20244a] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/10">
            <Bot size={21} />
          </div>
          <span className="text-lg font-semibold">Nora AI</span>
        </div>
        <div className="max-w-xl pb-12">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-[#aaaef8]">Your intelligent assistant</p>
          <h1 className="text-5xl font-semibold leading-[1.08]">Think freely.<br />Create faster.</h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-[#cfd2ea]">
            Have natural conversations, organize your ideas, and turn questions into clear answers.
          </p>
        </div>
        <p className="text-sm text-[#aeb2cf]">Private conversations, securely connected.</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#20244a] text-white"><Bot size={21} /></div>
            <span className="text-lg font-semibold text-[#20244a]">Nora AI</span>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#f1f3f9]">Welcome back</h2>
          <p className="mt-2 text-sm text-[#969daf]">Sign in to continue to your workspace.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#cfd3df]">Email address</span>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a1a7b7]" size={18} />
                <input name="email" type="email" required value={form.email} onChange={update} placeholder="you@example.com"
                  className="h-12 w-full rounded-xl border border-[#3a4058] bg-[#242940] pl-11 pr-4 text-sm text-[#edf0f7] outline-none transition placeholder:text-[#7f8599] focus:border-[#7779df] focus:ring-4 focus:ring-[#7779df]/10" />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#cfd3df]">Password</span>
              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a1a7b7]" size={18} />
                <input name="password" type="password" required minLength={6} value={form.password} onChange={update} placeholder="At least 6 characters"
                  className="h-12 w-full rounded-xl border border-[#3a4058] bg-[#242940] pl-11 pr-4 text-sm text-[#edf0f7] outline-none transition placeholder:text-[#7f8599] focus:border-[#7779df] focus:ring-4 focus:ring-[#7779df]/10" />
              </div>
              <span className="mt-1.5 block text-xs text-[#858b9e]">Must be at least 6 characters.</span>
            </label>
            <button disabled={status === "loading"} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6264dc] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(98,100,220,0.22)] transition hover:bg-[#5658c9] disabled:opacity-60">
              {status === "loading" ? "Signing in..." : "Sign in"} <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#969daf]">
            New to Nora AI? <Link to="/register" className="font-semibold text-[#6264dc] hover:text-[#5658c9]">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Login;
