import { Component } from '@angular/core';
import { IconComponent } from './icon.component';

/** Cadre commun des pages de connexion / inscription : panneau visuel + formulaire (ng-content). */
@Component({
  selector: 'app-auth-frame',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="auth-wrap">
      <section class="hero">
        <div class="grid-bg"></div>
        <div class="orb a"></div>
        <div class="orb b"></div>

        <div class="brand">
          <span class="logo"><app-icon name="send" [size]="18" /></span>
          <span>SupportPilot</span>
        </div>

        <div class="hero-body">
          <span class="pill"><app-icon name="zap" [size]="14" /> Support client intelligent</span>
          <h2>Pilotez chaque réclamation,<br /><em>du premier message à la résolution.</em></h2>
          <p>Centralisez vos tickets, suivez les délais et offrez à vos clients un service clair et réactif.</p>

          <div class="glass float">
            <div class="row between">
              <span class="ref-d">TCK-7F3A91C2</span>
              <span class="mini crit">● Critique</span>
            </div>
            <strong>Livraison en retard — commande #4821</strong>
            <div class="row between small">
              <span>En cours · Adam A.</span>
              <span class="ok">SLA : 3 h restantes</span>
            </div>
          </div>
        </div>

        <ul class="feats">
          <li><app-icon name="shield" [size]="16" /> Accès sécurisé par rôle</li>
          <li><app-icon name="clock" [size]="16" /> Suivi des délais (SLA)</li>
          <li><app-icon name="activity" [size]="16" /> Tableaux de bord en temps réel</li>
        </ul>
      </section>

      <section class="panel">
        <div class="panel-inner"><ng-content /></div>
      </section>
    </div>`,
  styles: [`
    .auth-wrap { display: grid; grid-template-columns: 1.1fr 1fr; min-height: 100vh; }
    .hero { position: relative; overflow: hidden; color: #fff; padding: 44px 56px; display: flex; flex-direction: column; justify-content: space-between;
      background: radial-gradient(1100px 560px at 8% -10%, #2B3FBF 0%, transparent 60%),
                  radial-gradient(900px 500px at 110% 110%, #0C7F78 0%, transparent 55%),
                  linear-gradient(160deg, #0B1530, #0A1128); }
    .grid-bg { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px); background-size: 44px 44px; -webkit-mask-image: radial-gradient(circle at 30% 40%, #000 0, transparent 70%); mask-image: radial-gradient(circle at 30% 40%, #000 0, transparent 70%); }
    .orb { position: absolute; border-radius: 50%; filter: blur(60px); opacity: .5; animation: float 12s ease-in-out infinite; }
    .orb.a { width: 280px; height: 280px; background: #3D5AFE; top: -70px; right: -50px; }
    .orb.b { width: 240px; height: 240px; background: #00BFA6; bottom: -80px; left: 22%; animation-delay: -5s; }
    .brand, .hero-body, .feats { position: relative; z-index: 1; }
    .hero-body { max-width: 520px; }
    .pill { display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 999px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.16); font-size: 12.5px; font-weight: 600; margin-bottom: 20px; }
    h2 { font-size: 36px; line-height: 1.15; margin-bottom: 14px; }
    h2 em { font-style: normal; background: linear-gradient(90deg, #7F95FF, #3FE0C8); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .hero-body > p { color: #B8C3E6; font-size: 15.5px; margin-bottom: 30px; }
    .glass { max-width: 380px; padding: 16px 18px; border-radius: 18px; background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.18); backdrop-filter: blur(14px); display: grid; gap: 8px; box-shadow: 0 24px 50px rgba(0,0,0,.25); }
    .glass.float { animation: float 7s ease-in-out infinite; }
    .row { display: flex; align-items: center; }
    .row.between { justify-content: space-between; }
    .ref-d { font-family: 'Sora', monospace; font-size: 12px; color: #9FB0FF; }
    .mini.crit { color: #FF8CA1; font-size: 12px; font-weight: 600; }
    .ok { color: #5BE9D2; }
    .small { font-size: 12.5px; color: #C6D0EE; }
    .feats { list-style: none; display: flex; gap: 22px; flex-wrap: wrap; color: #C6D0EE; font-size: 13px; }
    .feats li { display: flex; align-items: center; gap: 8px; }
    .feats app-icon { color: #3FE0C8; }
    .panel { display: grid; place-items: center; padding: 40px 24px; background: #fff; }
    .panel-inner { width: 100%; max-width: 420px; }
    @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }
    @media (max-width: 900px) { .auth-wrap { grid-template-columns: 1fr; } .hero { display: none; } }
  `]
})
export class AuthFrameComponent {}
