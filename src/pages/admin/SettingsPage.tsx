import { useSettings, useUpdateSettings } from '@/hooks/useDatabase';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { sendWhatsApp } from '@/hooks/useWhatsAppMessages';

const PROJECT_REF = (import.meta.env.VITE_SUPABASE_PROJECT_ID as string) || '';
const WEBHOOK_URL = PROJECT_REF ? `https://${PROJECT_REF}.supabase.co/functions/v1/whatsapp-webhook` : '';

type FormState = Record<string, any>;

const Field = ({
  label, field, type = 'text', placeholder = '', form, setForm,
}: {
  label: string; field: string; type?: string; placeholder?: string;
  form: FormState; setForm: React.Dispatch<React.SetStateAction<FormState>>;
}) => (
  <div>
    <label className="block font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</label>
    <input
      type={type}
      value={form[field] ?? ''}
      onChange={e => setForm(prev => ({ ...prev, [field]: type === 'number' ? +e.target.value : e.target.value }))}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 border border-border bg-background rounded-md font-body text-sm text-foreground focus:outline-none focus:border-primary"
    />
  </div>
);

const TextArea = ({
  label, field, rows = 2, form, setForm,
}: {
  label: string; field: string; rows?: number;
  form: FormState; setForm: React.Dispatch<React.SetStateAction<FormState>>;
}) => (
  <div>
    <label className="block font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</label>
    <textarea
      value={form[field] ?? ''}
      onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
      rows={rows}
      className="w-full px-4 py-2.5 border border-border bg-background rounded-md font-body text-sm text-foreground focus:outline-none focus:border-primary resize-none"
    />
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-card border border-border p-6 rounded-lg">
    <h3 className="font-heading text-lg font-bold uppercase tracking-wider mb-4 text-foreground">{title}</h3>
    <div className="space-y-4">{children}</div>
  </div>
);

const SettingsPage = () => {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const s = settings as any;
  const [form, setForm] = useState<FormState>({
    site_name: '', site_description: '', meta_title: '', meta_description: '',
    whatsapp_number: '', instagram_handle: '', free_shipping_threshold: 200, currency: 'SAR',
    language: 'en',
    logo_url: '', favicon_url: '', footer_description: '', footer_copyright: '', footer_tagline: '',
    contact_email: '', contact_phone: '', contact_address: '',
    facebook_url: '', twitter_url: '', youtube_url: '', instagram_url: '',
    badge_authentic: '', badge_free_delivery: '', badge_return_policy: '', badge_cod: '',
    promotion_cost_usd: 0,
    wa_enabled: false, wa_phone_number_id: '', wa_business_account_id: '', wa_access_token: '', wa_verify_token: '', wa_default_template: '',
  });

  useEffect(() => {
    if (settings) {
      setForm({
        site_name: s.site_name || '', site_description: s.site_description || '',
        meta_title: s.meta_title || '', meta_description: s.meta_description || '',
        whatsapp_number: s.whatsapp_number || '', instagram_handle: s.instagram_handle || '',
        free_shipping_threshold: Number(s.free_shipping_threshold) || 200, currency: s.currency || 'SAR',
        language: s.language || 'en',
        logo_url: s.logo_url || '/logo.png', favicon_url: s.favicon_url || '/favicon.ico',
        footer_description: s.footer_description || '', footer_copyright: s.footer_copyright || '', footer_tagline: s.footer_tagline || '',
        contact_email: s.contact_email || '', contact_phone: s.contact_phone || '', contact_address: s.contact_address || '',
        facebook_url: s.facebook_url || '', twitter_url: s.twitter_url || '', youtube_url: s.youtube_url || '', instagram_url: s.instagram_url || '',
        badge_authentic: s.badge_authentic || '',
        badge_free_delivery: s.badge_free_delivery || '',
        badge_return_policy: s.badge_return_policy || '',
        badge_cod: s.badge_cod || '',
        promotion_cost_usd: Number(s.promotion_cost_usd) || 0,
        wa_enabled: !!s.wa_enabled,
        wa_phone_number_id: s.wa_phone_number_id || '',
        wa_business_account_id: s.wa_business_account_id || '',
        wa_access_token: s.wa_access_token || '',
        wa_verify_token: s.wa_verify_token || '',
        wa_default_template: s.wa_default_template || '',
      });
    }
  }, [settings]);

  const [testingWA, setTestingWA] = useState(false);
  const [savingWA, setSavingWA] = useState(false);

  const handleSaveWA = async () => {
    setSavingWA(true);
    try {
      await updateSettings.mutateAsync(form);
      toast.success('WhatsApp settings saved ✓');
    } catch (e: any) {
      toast.error(e?.message || 'Save failed');
    } finally {
      setSavingWA(false);
    }
  };

  const handleTestWA = async () => {
    if (!form.wa_phone_number_id || !form.wa_access_token) {
      toast.error('Phone Number ID + Access Token দিতে হবে test করতে');
      return;
    }
    setTestingWA(true);
    try {
      await updateSettings.mutateAsync(form);
      await sendWhatsApp({ to: '0', mode: 'test' });
      toast.success('WhatsApp credentials valid ✓');
    } catch (e: any) {
      toast.error(e?.message || 'Test failed');
    } finally {
      setTestingWA(false);
    }
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings.mutateAsync(form);
      toast.success('Settings saved');
    } catch { toast.error('Failed to save'); }
  };

  if (isLoading) return <p className="text-center py-10 text-muted-foreground">Loading...</p>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold uppercase tracking-wider text-foreground">Settings</h1>
        <p className="font-body text-sm text-muted-foreground mt-1">Store configuration, branding & SEO</p>
      </div>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
        <Section title="Store Identity">
          <Field form={form} setForm={setForm} label="Site Name" field="site_name" />
          <TextArea form={form} setForm={setForm} label="Site Description" field="site_description" />
          <div className="grid grid-cols-2 gap-4">
            <Field form={form} setForm={setForm} label="Logo URL" field="logo_url" placeholder="/logo.png" />
            <Field form={form} setForm={setForm} label="Favicon URL" field="favicon_url" placeholder="/favicon.ico" />
          </div>
          {form.logo_url && (
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary rounded-md">
                <img src={form.logo_url} alt="Logo preview" className="h-10 w-auto" />
              </div>
              <span className="font-body text-xs text-muted-foreground">Logo preview</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Field form={form} setForm={setForm} label="Currency" field="currency" />
            <Field form={form} setForm={setForm} label="Free Shipping Min" field="free_shipping_threshold" type="number" />
          </div>
          <div>
            <Field form={form} setForm={setForm} label="Total Promotion Cost (USD)" field="promotion_cost_usd" type="number" placeholder="0" />
            <p className="font-body text-xs text-muted-foreground mt-1">Total ad/promotion spend in USD. Dashboard will show cost per delivered order.</p>
          </div>
          <div>
            <label className="block font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">Website Language</label>
            <select value={form.language} onChange={e => setForm(prev => ({ ...prev, language: e.target.value }))}
              className="w-full px-4 py-2.5 border border-border bg-background rounded-md font-body text-sm text-foreground focus:outline-none focus:border-primary">
              <option value="en">English</option>
              <option value="ar">العربية (Arabic)</option>
            </select>
            <p className="font-body text-xs text-muted-foreground mt-1">This changes the entire frontend language and direction (RTL for Arabic)</p>
          </div>
        </Section>

        <Section title="SEO Settings">
          <Field form={form} setForm={setForm} label="Meta Title" field="meta_title" />
          <p className="font-body text-xs text-muted-foreground -mt-3">{(form.meta_title || '').length}/60 characters</p>
          <TextArea form={form} setForm={setForm} label="Meta Description" field="meta_description" />
          <p className="font-body text-xs text-muted-foreground -mt-3">{(form.meta_description || '').length}/160 characters</p>
        </Section>

        <Section title="Contact Information">
          <div className="grid grid-cols-2 gap-4">
            <Field form={form} setForm={setForm} label="Contact Email" field="contact_email" placeholder="info@example.com" />
            <Field form={form} setForm={setForm} label="Contact Phone" field="contact_phone" placeholder="+966 5X XXX XXXX" />
          </div>
          <Field form={form} setForm={setForm} label="Address" field="contact_address" placeholder="Riyadh, Saudi Arabia" />
          <Field form={form} setForm={setForm} label="WhatsApp Number" field="whatsapp_number" placeholder="966500000000" />
        </Section>

        <Section title="Social Media Links">
          <div className="grid grid-cols-2 gap-4">
            <Field form={form} setForm={setForm} label="Instagram URL" field="instagram_url" placeholder="https://instagram.com/..." />
            <Field form={form} setForm={setForm} label="Facebook URL" field="facebook_url" placeholder="https://facebook.com/..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field form={form} setForm={setForm} label="Twitter URL" field="twitter_url" placeholder="https://twitter.com/..." />
            <Field form={form} setForm={setForm} label="YouTube URL" field="youtube_url" placeholder="https://youtube.com/..." />
          </div>
          <Field form={form} setForm={setForm} label="Instagram Handle (legacy)" field="instagram_handle" />
        </Section>

        <Section title="Product Page Trust Badges">
          <Field form={form} setForm={setForm} label="100% Authentic Text" field="badge_authentic" placeholder="100% Authentic - Verified by Foysal Electronics" />
          <Field form={form} setForm={setForm} label="Free Delivery Text" field="badge_free_delivery" placeholder="Free delivery across Saudi Arabia on orders over 30 SAR" />
          <Field form={form} setForm={setForm} label="Return Policy Text" field="badge_return_policy" placeholder="30-day easy return policy" />
          <Field form={form} setForm={setForm} label="Cash on Delivery Text" field="badge_cod" placeholder="Cash on Delivery available" />
        </Section>

        <Section title="Footer Settings">
          <TextArea form={form} setForm={setForm} label="Footer Description" field="footer_description" />
          <Field form={form} setForm={setForm} label="Copyright Text" field="footer_copyright" placeholder="© 2026 Store Name. All rights reserved." />
          <Field form={form} setForm={setForm} label="Footer Tagline" field="footer_tagline" placeholder="🇸🇦 Free delivery across Saudi Arabia" />
        </Section>

        <Section title="WhatsApp Cloud API">
          <div className="flex items-center justify-between gap-3 p-3 bg-secondary/50 rounded-md">
            <div>
              <p className="font-body text-sm font-semibold">Enable WhatsApp Cloud API</p>
              <p className="font-body text-xs text-muted-foreground">Send & receive messages directly from the admin panel via Meta's official API.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={!!form.wa_enabled}
                onChange={e => setForm(prev => ({ ...prev, wa_enabled: e.target.checked }))} />
              <div className="w-11 h-6 bg-muted rounded-full peer peer-checked:bg-green-600 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
            </label>
          </div>

          <Field form={form} setForm={setForm} label="Phone Number ID" field="wa_phone_number_id" placeholder="e.g. 123456789012345" />
          <Field form={form} setForm={setForm} label="WhatsApp Business Account ID (WABA)" field="wa_business_account_id" />
          <Field form={form} setForm={setForm} label="Permanent Access Token" field="wa_access_token" type="password" placeholder="EAAG..." />
          <Field form={form} setForm={setForm} label="Webhook Verify Token (your choice)" field="wa_verify_token" placeholder="any-secret-string-you-make-up" />
          <Field form={form} setForm={setForm} label="Default Template Name (for outside-24h messages)" field="wa_default_template" placeholder="hello_world" />

          <div className="p-3 bg-background border border-border rounded-md">
            <p className="font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">Webhook Callback URL</p>
            <p className="font-mono text-xs break-all text-foreground">{WEBHOOK_URL || '— (project ref missing) —'}</p>
            <p className="font-body text-[11px] text-muted-foreground mt-1">Paste this in Meta → WhatsApp → Configuration → Webhook. Use your verify token above. Subscribe to <strong>messages</strong> field.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleSaveWA} disabled={savingWA}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-5 py-2 rounded-md text-sm font-semibold disabled:opacity-50">
              {savingWA ? 'Saving...' : '💾 Save WhatsApp Settings'}
            </button>
            <button type="button" onClick={handleTestWA} disabled={testingWA}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md text-sm font-semibold disabled:opacity-50">
              {testingWA ? 'Testing...' : '⚡ Save & Test Connection'}
            </button>
          </div>
          <p className="font-body text-xs text-muted-foreground">
            💡 শুধু Verify Token দিয়ে Save করুন → তারপর Meta তে paste করুন। Phone Number ID + Access Token পরে দিলেও চলবে।
          </p>


          <details className="bg-background border border-border rounded-md p-3 mt-2">
            <summary className="cursor-pointer font-body text-sm font-semibold">📖 Setup Guide (click to expand)</summary>
            <ol className="mt-3 space-y-2 text-xs text-muted-foreground list-decimal list-inside font-body">
              <li>Create a Meta Business Account at <a className="text-primary underline" href="https://business.facebook.com" target="_blank" rel="noreferrer">business.facebook.com</a>.</li>
              <li>Add the WhatsApp product → get a test number or add your own.</li>
              <li>Copy <strong>Phone Number ID</strong> and <strong>WABA ID</strong> from the API Setup page.</li>
              <li>Create a <strong>System User</strong> → generate a <strong>Permanent Access Token</strong> with <code>whatsapp_business_messaging</code> + <code>whatsapp_business_management</code> scopes.</li>
              <li>In Meta → WhatsApp → Configuration → Webhook: paste the Callback URL above + your Verify Token. Subscribe to the <strong>messages</strong> field.</li>
              <li>Submit message templates for approval (needed for messages outside the 24-hour reply window). Set the approved template name as your Default Template above.</li>
            </ol>
            <p className="text-xs text-muted-foreground mt-3 font-body">⚠️ <strong>24-hour rule</strong>: free-form text only works within 24h of customer reply. Outside that, only approved templates can be sent.</p>
          </details>
        </Section>

        <button type="submit" disabled={updateSettings.isPending}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-md font-body text-sm font-bold tracking-wider uppercase hover:bg-primary/90 transition-all disabled:opacity-50">
          {updateSettings.isPending ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
};

export default SettingsPage;
