
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import { Twitter, Linkedin, Github, Mail } from "lucide-react";

const footerLinks = {
  Product: ["Features", "Pricing", "AI Matching", "For Recruiters"],
  Resources: ["Blog", "Help Center", "API Docs", "Career Tips"],
  Company: ["About Us", "Careers", "Press", "Contact"],
  Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy"],
};

const socials = [
  { icon: Twitter, label: "Twitter", href: "#" },
  { icon: Linkedin, label: "LinkedIn", href: "#" },
  { icon: Github, label: "GitHub", href: "#" },
  { icon: Mail, label: "Email", href: "#" },
];

export function Footer() {
  return (
    <footer className="bg-background border-t border-border/50">
      <div className="container mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-12 mb-20">

          {/* Brand column */}
          <div className="col-span-2">
            <Link to="/" className="inline-flex mb-5">
              <img src={logo} alt="Career Compass AI" className="h-8 w-auto" />
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6 max-w-xs">
              AI-powered career platform helping millions find their dream jobs and advance their professional journey.
            </p>
            {/* Socials */}
            <div className="flex gap-3">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-secondary/50 text-muted-foreground/50 hover:bg-primary/10 hover:text-primary transition-all border border-border/50"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-[10px] font-black text-foreground uppercase tracking-[2px] mb-6">{category}</h4>
              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link}>
                    <Link
                      to={`/p/${link.toLowerCase().replace(/\s+/g, "-")}`}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-10 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-6">
          <p className="text-[11px] font-medium text-muted-foreground/60 tracking-tight">
            © {new Date().getFullYear()} Career Compass AI by CloudPyIT. Scaled for performance.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-[11px] font-medium text-muted-foreground/40 italic">Built for the future of work.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
