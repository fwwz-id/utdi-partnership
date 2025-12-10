import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import Image from "next/image";
import {Link} from "@/i18n/navigation"

const quickLinks = [
  { label: "KEUPORTAL", href: "#" },
  { label: "SIAKAD", href: "#" },
  { label: "SIWALI", href: "#" },
  { label: "Library", href: "#" },
  { label: "Career Center", href: "#" },
];

const platformLinks = [
  { label: "Partner Directory", href: "/partners" },
  { label: "MoU Directory", href: "/mou" },
  { label: "International Students", href: "/international-students" },
  { label: "Announcements", href: "/announcements" },
];

// const socialLinks = [
//   { icon: Facebook, href: "#", label: "Facebook" },
//   { icon: Instagram, href: "#", label: "Instagram" },
//   { icon: Twitter, href: "#", label: "Twitter" },
//   { icon: Youtube, href: "#", label: "YouTube" },
//   { icon: Linkedin, href: "#", label: "LinkedIn" },
// ];

export default function PublicFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="max-w-8xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* University Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-20 items-center justify-center rounded-lg text-primary">
                <Image
                  src="/logo/utdi-white.png"
                  width={150}
                  height={150}
                  alt="UTDI Logo"
                />
              </div>
              <div>
                <h3 className="font-bold text-lg">UTDI</h3>
                <p className="text-xs text-primary-foreground/70">
                  International Office
                </p>
              </div>
            </div>
            <p className="text-sm text-primary-foreground/80 leading-relaxed">
              Universitas Teknologi Digital Indonesia (UTDI) – dahulu STMIK
              Akakom
            </p>
            <div className="space-y-2 text-sm text-primary-foreground/70">
              <div className="flex items-start gap-2">
                <MapPinIcon className="h-4 w-4 mt-0.5 shrink-0" />
                <span>
                  Jl. Raya Janti Karang Jambe No. 143, Yogyakarta 55198,
                  Indonesia
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 shrink-0" />
                <span>+62 274 486664</span>
              </div>
              <div className="flex items-center gap-2">
                <MailIcon className="h-4 w-4 shrink-0" />
                <span>oia@utdi.ac.id</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-secondary mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-secondary transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-semibold text-secondary mb-4">Platform</h4>
            <ul className="space-y-2">
              {platformLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-secondary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h4 className="font-semibold text-secondary mb-4">Follow Us</h4>
            <div className="flex flex-wrap gap-3">
              {/* {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/10 hover:bg-secondary hover:text-navy transition-all duration-200"
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))} */}
            </div>
            <div className="mt-6">
              <p className="text-xs text-primary-foreground/50">
                TikTok: @utdi_official
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-primary-foreground/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-primary-foreground/60">
              © {new Date().getFullYear()} UTDI International Office. All rights
              reserved.
            </p>
            <div className="flex gap-6">
              <a
                href="#"
                className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
