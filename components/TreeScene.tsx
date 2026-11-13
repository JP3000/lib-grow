'use client';

import type { ReactNode } from 'react';

function StageArt({ index }: { index: number }): ReactNode {
  switch (index) {
    case 0:
      return (
        <g>
          <ellipse cx="160" cy="227" rx="32" ry="9" fill="#9a775a" />
          <ellipse cx="160" cy="224" rx="25" ry="6.5" fill="#b08a68" />
          <g transform="rotate(-12 160 214)">
            <ellipse cx="160" cy="214" rx="7" ry="9.5" fill="#c08a4e" />
            <path d="M157 219 q3 -5 6 -2" stroke="#8b5f35" strokeWidth="1.1" fill="none" opacity=".7" />
            <ellipse cx="158" cy="210" rx="2" ry="3.2" fill="#e2b57f" opacity=".8" />
          </g>
          <g stroke="#e7c96e" strokeWidth="1.3" strokeLinecap="round" opacity=".9">
            <path d="M140 206 l-4 -4" />
            <path d="M182 209 l4 -4" />
            <path d="M160 195 v-5" />
          </g>
        </g>
      );
    case 1:
      return (
        <g>
          <ellipse cx="160" cy="228" rx="36" ry="10" fill="#9a775a" />
          <ellipse cx="160" cy="225" rx="29" ry="7" fill="#b08a68" />
          <path d="M160 226 C160 216 160 207 160 198" stroke="#5f9550" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M160 211 C151 211.5 144.5 205 143 196 C152.5 196.5 159 202 160 211 Z" fill="url(#gLeaf)" />
          <path d="M160 205 C169 204.5 175.5 198 177 189.5 C168 190 161.5 196 160 205 Z" fill="url(#gLeaf2)" />
          <circle cx="160" cy="197" r="2.2" fill="#f2d47c" />
        </g>
      );
    case 2:
      return (
        <g>
          <ellipse cx="160" cy="228" rx="40" ry="11" fill="#9a775a" />
          <ellipse cx="160" cy="225" rx="32" ry="8" fill="#b08a68" />
          <path d="M160 226 C159 211 159 197 160 179" stroke="#699b57" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <path d="M159 211 C146 212 137.5 203 136 192 C148 192.5 157 199 159 211 Z" fill="url(#gLeaf)" />
          <path d="M161 203 C174 203 182.5 194 184 183 C172 183.5 163 190 161 203 Z" fill="url(#gLeaf2)" />
          <path d="M160 193 C151 192 145.5 186 144 178.5 C153 179 159 184.5 160 193 Z" fill="url(#gLeaf2)" />
          <path d="M161 187 C168 186.5 173 181 174 174.5 C166 175 162 179.5 161 187 Z" fill="url(#gLeaf)" />
        </g>
      );
    case 3:
      return (
        <g>
          <ellipse cx="160" cy="229" rx="44" ry="12" fill="#9a775a" />
          <ellipse cx="160" cy="226" rx="35" ry="8.5" fill="#b08a68" />
          <path d="M160 229 C160 215 159 200 160 183" stroke="url(#gTrunk)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M160 202 C152 197 147 193 142 189.5" stroke="url(#gTrunk)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M160 197 C168 192.5 173 189 178 185.5" stroke="url(#gTrunk)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <g className="canopy">
            <circle cx="140" cy="177" r="18" fill="url(#gLeaf)" />
            <circle cx="180" cy="175" r="19" fill="url(#gLeaf)" />
            <circle cx="160" cy="159" r="22" fill="url(#gLeaf2)" />
            <circle cx="151" cy="168" r="11" fill="#8cc47a" opacity=".75" />
          </g>
        </g>
      );
    case 4:
      return (
        <g>
          <ellipse cx="160" cy="229" rx="48" ry="13" fill="#9a775a" />
          <ellipse cx="160" cy="226" rx="38" ry="9" fill="#b08a68" />
          <path d="M160 229 C160 213 159 196 160 176" stroke="url(#gTrunk)" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M160 199 C151 193 145 188 140 183.5" stroke="url(#gTrunk)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M160 193 C169 188 175 184 181 179.5" stroke="url(#gTrunk)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g className="canopy">
            <circle cx="132" cy="168" r="22" fill="url(#gLeaf)" />
            <circle cx="188" cy="166" r="23" fill="url(#gLeaf)" />
            <circle cx="160" cy="145" r="26" fill="url(#gLeaf2)" />
            <circle cx="146" cy="157" r="16" fill="#8cc47a" opacity=".8" />
            <circle cx="176" cy="154" r="15" fill="#a5d18f" opacity=".9" />
          </g>
          <g fill="#f6c3ce">
            <circle cx="134" cy="156" r="3.4" />
            <circle cx="170" cy="149" r="3" />
            <circle cx="156" cy="136" r="3.6" />
            <circle cx="192" cy="172" r="3" />
            <circle cx="121" cy="176" r="2.6" />
            <circle cx="180" cy="132" r="2.8" />
          </g>
          <g fill="#ef9fb0" opacity=".9">
            <circle cx="134" cy="156" r="1.2" />
            <circle cx="170" cy="149" r="1.1" />
            <circle cx="156" cy="136" r="1.2" />
            <circle cx="192" cy="172" r="1" />
          </g>
          <g fill="#f6c3ce" opacity=".8">
            <ellipse cx="114" cy="198" rx="3" ry="1.6" transform="rotate(-24 114 198)" />
            <ellipse cx="206" cy="190" rx="2.6" ry="1.4" transform="rotate(18 206 190)" />
          </g>
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx="160" cy="230" rx="54" ry="14" fill="#9a775a" />
          <ellipse cx="160" cy="227" rx="43" ry="9.5" fill="#b08a68" />
          <path d="M160 230 C158 212 158 194 160 170" stroke="url(#gTrunk)" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M158 218 C150 214 143 211 136 209" stroke="url(#gTrunk)" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M161 213 C169 209 176 206 183 204" stroke="url(#gTrunk)" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M160 194 C148 189 140 184 134 177" stroke="url(#gTrunk)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M160 189 C173 184 182 179 189 172" stroke="url(#gTrunk)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <g className="canopy">
            <circle cx="121" cy="158" r="26" fill="url(#gLeaf)" />
            <circle cx="199" cy="156" r="28" fill="url(#gLeaf)" />
            <circle cx="160" cy="127" r="32" fill="url(#gLeaf2)" />
            <circle cx="140" cy="143" r="21" fill="#8cc47a" opacity=".85" />
            <circle cx="182" cy="141" r="21" fill="#a5d18f" opacity=".85" />
          </g>
          <g className="canopy delay">
            <circle cx="112" cy="172" r="14" fill="#6ba967" opacity=".9" />
            <circle cx="208" cy="170" r="15" fill="#6ba967" opacity=".85" />
          </g>
          <g fill="#ef9d5c">
            <circle cx="133" cy="150" r="4" />
            <circle cx="176" cy="136" r="4" />
            <circle cx="198" cy="164" r="3.6" />
            <circle cx="148" cy="119" r="3.5" />
            <circle cx="186" cy="172" r="3.2" />
            <circle cx="120" cy="176" r="3" />
          </g>
          <g fill="#fbd7b0" opacity=".7">
            <circle cx="131.5" cy="148.5" r="1.2" />
            <circle cx="174.5" cy="134.5" r="1.2" />
            <circle cx="196.5" cy="162.5" r="1" />
          </g>
        </g>
      );
  }
}

export function TreeScene({ stageIndex }: { stageIndex: number }) {
  return (
    <svg
      className="tree"
      viewBox="0 0 320 250"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f3dd" />
          <stop offset="1" stopColor="#f9f1df" />
        </linearGradient>
        <linearGradient id="gLeaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8cc47a" />
          <stop offset="1" stopColor="#4f8f55" />
        </linearGradient>
        <linearGradient id="gLeaf2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#acd695" />
          <stop offset="1" stopColor="#6ba967" />
        </linearGradient>
        <linearGradient id="gTrunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6547" />
          <stop offset="0.55" stopColor="#745137" />
          <stop offset="1" stopColor="#5e412b" />
        </linearGradient>
        <radialGradient id="gSun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fbe7a6" />
          <stop offset="1" stopColor="#f2ce6e" />
        </radialGradient>
      </defs>

      <rect width="320" height="250" fill="url(#gSky)" />
      <g className="sun">
        <circle cx="258" cy="46" r="42" fill="#f7db8a" opacity="0.14" />
        <circle cx="258" cy="46" r="24" fill="url(#gSun)" opacity="0.95" />
      </g>
      <g className="clouds" fill="#ffffff" opacity="0.78">
        <ellipse cx="66" cy="54" rx="25" ry="9.5" />
        <ellipse cx="86" cy="48" rx="17" ry="8" />
        <ellipse cx="214" cy="78" rx="21" ry="7.5" />
        <ellipse cx="230" cy="73" rx="13" ry="6.5" />
      </g>
      <path d="M0 200 Q52 174 112 194 T224 190 T320 184 V250 H0 Z" fill="#e4eed7" />
      <path d="M0 214 Q70 194 152 212 T320 204 V250 H0 Z" fill="#d7e5c6" />
      <ellipse cx="160" cy="233" rx="118" ry="16" fill="#dce8c9" />
      <ellipse cx="160" cy="231" rx="46" ry="8.5" fill="#b79371" opacity="0.45" />
      <g className="grass" stroke="#8fae76" strokeWidth="1.4" strokeLinecap="round" opacity="0.7">
        <path d="M64 231 q2 -7 5 -9" />
        <path d="M70 231 q-1 -6 1 -10" />
        <path d="M250 230 q2 -6 5 -8" />
        <path d="M243 230 q-1 -5 1 -9" />
      </g>

      <g className="pollen" fill="#efd48a">
        <circle cx="92" cy="150" r="2" style={{ animationDelay: '-1.4s' }} />
        <circle cx="212" cy="120" r="1.6" style={{ animationDelay: '-4.2s' }} />
        <circle cx="240" cy="188" r="1.8" style={{ animationDelay: '-2.6s' }} />
        <circle cx="76" cy="196" r="1.4" style={{ animationDelay: '-6.8s' }} />
        <circle cx="188" cy="96" r="1.5" style={{ animationDelay: '-5.5s' }} />
      </g>

      {[0, 1, 2, 3, 4, 5].map((index) => (
        <g key={index} className={`stage ${index === stageIndex ? 'active' : ''}`}>
          <StageArt index={index} />
        </g>
      ))}
    </svg>
  );
}
