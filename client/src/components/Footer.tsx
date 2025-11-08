import { Link } from "wouter";
import { MessageCircle, Mail, Twitter, Youtube } from "lucide-react";
import { SiDiscord } from "react-icons/si";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <h3 className="font-heading text-lg font-semibold bg-gradient-to-r from-[#FF8C00] to-[#FFA500] bg-clip-text text-transparent">
              Bitcoin Daily Mentorship
            </h3>
            <p className="text-sm text-muted-foreground">
              Transform from beginner to confident crypto trader in 90 days
            </p>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors inline-block" data-testid="link-privacy">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors inline-block" data-testid="link-terms">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="text-muted-foreground hover:text-foreground transition-colors inline-block" data-testid="link-refund">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/help" className="text-muted-foreground hover:text-foreground transition-colors inline-block" data-testid="link-help">
                  Help Center
                </Link>
              </li>
              <li>
                <a 
                  href="mailto:support@bitcoindailymentorship.com" 
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5"
                  data-testid="link-email-support"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Community</h4>
            <div className="flex gap-3">
              <a
                href="https://discord.gg/bitcoinmentorship"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-discord"
                aria-label="Join our Discord community"
              >
                <SiDiscord className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com/btcmentorship"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-twitter"
                aria-label="Follow us on Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://youtube.com/@bitcoinmentorship"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-youtube"
                aria-label="Subscribe to our YouTube channel"
              >
                <Youtube className="h-5 w-5" />
              </a>
              <a
                href="https://t.me/bitcoinmentorship"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-telegram"
                aria-label="Join our Telegram group"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-border/40">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>© {currentYear} Bitcoin Daily Mentorship. All rights reserved.</p>
          </div>
          <div className="mt-4 text-center">
            <p className="text-xs text-muted-foreground max-w-4xl mx-auto">
              <strong>Risk Disclaimer:</strong> Trading cryptocurrencies and other financial instruments involves substantial risk of loss and is not suitable for every investor. The valuation of cryptocurrencies may fluctuate, and you may lose all or a substantial amount of your investment. Past performance is not indicative of future results. This course provides educational content only and is not financial advice, investment advice, or a recommendation to buy, sell, or hold any security or cryptocurrency. You should consult with qualified financial, legal, and tax professionals before making any investment decisions. Never invest more than you can afford to lose.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
