import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <Crown className="h-6 w-6 text-primary" />
              <span className="font-heading text-lg text-gradient-gold">ChessMaster</span>
            </Link>
            <p className="text-muted-foreground text-sm">
              Play chess online, improve your skills, and earn real rewards.
            </p>
          </div>

          {/* Play */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Play</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/play/computer" className="text-muted-foreground hover:text-foreground transition-colors">
                  Play vs Computer
                </Link>
              </li>
              <li>
                <Link to="/play/local" className="text-muted-foreground hover:text-foreground transition-colors">
                  Play Local
                </Link>
              </li>
              <li>
                <Link to="/play/online" className="text-muted-foreground hover:text-foreground transition-colors">
                  Play Online
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="text-muted-foreground hover:text-foreground transition-colors">
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/how-to-play" className="text-muted-foreground hover:text-foreground transition-colors">
                  How to Play
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy-policy" className="text-muted-foreground hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-muted-foreground hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} ChessMaster. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
