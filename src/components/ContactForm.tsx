import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from "react-i18next";

const configuredThanksUrl = import.meta.env.VITE_THANKS_URL?.trim() ?? "";

function thanksEndpoint() {
    if (configuredThanksUrl) return configuredThanksUrl;
    if (window.location.hostname.endsWith(".netlify.app")) return "/api/thanks";
    return "";
}

function sendThanks(input: { name: string; email: string; lang: string }) {
    const url = thanksEndpoint();
    if (!url) return;

    const lang = input.lang.toLowerCase().startsWith("es") ? "es" : "en";
    void fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
            name: input.name,
            email: input.email,
            lang,
        }),
    }).catch(() => undefined);
}

const SLOW_SUBMIT_MS = 2500;

const ContactForm = () => {
    const [loading, setLoading] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);
    const sendingRef = useRef(false);
    const { t, i18n } = useTranslation();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (sendingRef.current) return;
        sendingRef.current = true;
        setLoading(true);

        const form = e.currentTarget;
        const formData = new FormData(form);
        const name = String(formData.get('name') ?? '');
        const email = String(formData.get('email') ?? '');
        const honey = formData.get('_honey');
        const payload: Record<string, string> = {
            name,
            email,
            message: String(formData.get('message') ?? ''),
            _captcha: 'false',
        };
        if (typeof honey === 'string' && honey.length > 0) {
            payload._honey = honey;
        }

        const lang = i18n.resolvedLanguage || i18n.language;
        const filledHoney = typeof honey === 'string' && honey.length > 0;
        let thanked = false;
        const thank = () => {
            if (thanked || filledHoney) return;
            thanked = true;
            sendThanks({ name, email, lang });
        };

        let released = false;
        const release = () => {
            if (released) return;
            released = true;
            form.reset();
            setLoading(false);
            toast.success('Thanks for your message!');
        };
        const slowTimer = window.setTimeout(() => {
            thank();
            release();
        }, SLOW_SUBMIT_MS);

        try {
            const res = await fetch('https://formsubmit.co/ajax/dev.diegobottegoni@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                keepalive: true,
                body: JSON.stringify(payload),
            });

            const data = await res.json().catch(() => null) as { success?: string; message?: string } | null;
            window.clearTimeout(slowTimer);

            if (res.ok && data?.success === 'true') {
                thank();
                release();
                return;
            }

            toast.error(data?.message || 'Oops! Something went wrong. Try again later.');
        } catch {
            window.clearTimeout(slowTimer);
            if (!released) {
                toast.error('Network error. Please try again later.');
            }
        } finally {
            window.clearTimeout(slowTimer);
            sendingRef.current = false;
            setLoading(false);
        }
    };

    return (
        <div className="bg-primary-d w-full pr-8">
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="space-y-5 w-full"
            >
                <input
                    type="text"
                    name="name"
                    placeholder={t("contactPage.form.name")}
                    required
                    className="w-full border border-gray-800 rounded-4xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <input
                    type="email"
                    name="email"
                    placeholder={t("contactPage.form.email")}
                    required
                    className="w-full border border-gray-800 rounded-4xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <textarea
                    name="message"
                    placeholder={t("contactPage.form.message")}
                    rows={10}
                    required
                    className="w-full border border-gray-800 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
                />

                {/* 🛡️ Anti-bot honeypot */}
                <input type="text" name="_honey" style={{ display: 'none' }} />

                {/* 🔒 Evitar CAPTCHA */}
                <input type="hidden" name="_captcha" value="false" />
                <div className='flex md:justify-end'>

                    <button
                        type="submit"
                        disabled={loading}
                        // className="w-full bg-gray-900 text-white py-3 rounded-full hover:bg-gray-800 transition text-lg font-medium disabled:opacity-60"
                        className='default-button w-full md:w-1/4 rounded-4xl md:rounded-full py-4'
                    >
                        {loading ? t("contactPage.form.sending") : t("contactPage.form.submit")}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ContactForm;
