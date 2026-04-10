import { Link } from "react-router-dom";

const TeamMember = ({ name, role, bio, emoji, location }) => (
  <div className="card" style={{ padding: 28 }}>
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "flex-start",
        marginBottom: 16,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "linear-gradient(135deg,#FF6B00,#CC5500)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          flexShrink: 0,
        }}
      >
        {emoji}
      </div>
      <div>
        <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 2 }}>
          {name}
        </h3>
        <div
          style={{
            fontSize: 13,
            color: "var(--saffron)",
            fontWeight: 700,
            marginBottom: 4,
          }}
        >
          {role}
        </div>
        {location && (
          <div style={{ fontSize: 12, color: "var(--text3)" }}>
            📍 {location}
          </div>
        )}
      </div>
    </div>
    <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.7 }}>
      {bio}
    </p>
  </div>
);

const Timeline = ({ year, title, desc }) => (
  <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
    <div
      style={{
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          background: "var(--saffron)",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 12,
          fontWeight: 800,
        }}
      >
        {year}
      </div>
      <div
        style={{
          width: 2,
          flex: 1,
          background: "rgba(255,107,0,.2)",
          marginTop: 6,
        }}
      />
    </div>
    <div style={{ paddingTop: 8, paddingBottom: 16 }}>
      <h4 style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
        {title}
      </h4>
      <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
        {desc}
      </p>
    </div>
  </div>
);

export default function About() {
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "30px 16px" }}>
      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🪷</div>
        <h1
          style={{
            fontSize: "clamp(26px,4vw,38px)",
            fontWeight: 800,
            marginBottom: 12,
          }}
        >
          About Guru ka Langar
        </h1>
        <p
          style={{
            fontSize: 16,
            color: "var(--text2)",
            lineHeight: 1.8,
            maxWidth: 600,
            margin: "0 auto",
            marginBottom: 20,
          }}
        >
          A community-powered platform born from the timeless Sikh tradition of
          Langar — free food for everyone, regardless of caste, creed, or
          religion. We built this to make that sacred tradition findable in the
          digital age.
        </p>
        <div
          style={{
            display: "inline-block",
            padding: "10px 24px",
            background: "#FFF3E8",
            border: "1px solid rgba(255,107,0,.2)",
            borderRadius: 30,
            fontSize: 14,
            color: "var(--saffron)",
            fontWeight: 700,
          }}
        >
          ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ 🙏
        </div>
      </div>

      {/* Mission */}
      <div
        className="card"
        style={{
          padding: "clamp(24px,4vw,40px)",
          marginBottom: 32,
          background: "linear-gradient(135deg,#1A1A2E,#0F3460)",
          color: "#fff",
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>
          Our Mission
        </h2>
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.8,
            color: "#C0C0D8",
            marginBottom: 16,
          }}
        >
          No one should go hungry while free food is available nearby. Our
          mission is to bridge the gap between langars — those giving free meals
          — and those who need them. Whether you're a student, traveler, or
          someone going through a tough time, Guru ka Langar is here to help you
          find nourishment and community.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
            gap: 16,
            marginTop: 24,
          }}
        >
          {[
            [
              "🍽️",
              "Zero Hunger",
              "Connect every hungry person with a free meal nearby",
            ],
            [
              "🤝",
              "Community",
              "Empower communities to share and serve each other",
            ],
            [
              "📱",
              "Technology",
              "Use tech for good — simple, fast, accessible",
            ],
          ].map(([icon, title, desc]) => (
            <div
              key={title}
              style={{
                background: "rgba(255,255,255,.08)",
                borderRadius: 14,
                padding: 18,
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{title}</div>
              <p style={{ fontSize: 13, color: "#A0A0C0", lineHeight: 1.6 }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* The Team / Authors */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>
            Meet the Creators
          </h2>
          <p style={{ color: "var(--text2)", fontSize: 14 }}>
            The people behind Guru ka Langar
          </p>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: 20,
            marginBottom: 24,
          }}
        >
          <TeamMember
            emoji="👨‍💻"
            name="Rakesh Kamboj"
            role="Founder & Lead Developer"
            location="India"
            bio="Passionate about technology and community service. Built Guru ka Langar to honour the tradition of langar and make free food findable for anyone. Full-stack developer with a love for social impact projects."
          />
          <TeamMember
            emoji="🎨"
            name="Muskan Kamboj"
            role="Design & Community"
            location="India"
            bio="Responsible for the user experience, design systems, and community outreach. Believes that great design should be invisible — the focus should always be on connecting people with food."
          />
          <TeamMember
            emoji="🤝"
            name="Our Volunteers"
            role="Community Contributors"
            location="Across India"
            bio="Dozens of volunteers across India who verify langars, manage local gurudwara partnerships, and help spread the word. This project is truly community-built."
          />
        </div>
        <div
          style={{
            textAlign: "center",
            padding: "20px",
            background: "var(--cream2)",
            borderRadius: 16,
            fontSize: 14,
            color: "var(--text2)",
          }}
        >
          💡 Want to join the team or contribute?{" "}
          <Link
            to="/contact"
            style={{ color: "var(--saffron)", fontWeight: 700 }}
          >
            Get in touch →
          </Link>
        </div>
      </section>

      {/* Story / Timeline */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>
          Our Story
        </h2>
        <Timeline
          year="'24"
          title="The Idea"
          desc="Noticed that many gurudwaras and organizations serve daily langar, but there was no single place to find them. Most people didn't even know about free food available 500 metres away."
        />
        <Timeline
          year="v1"
          title="First Version"
          desc="Built a simple prototype with basic listing and map. Shared in local WhatsApp groups — immediate response showed the real need."
        />
        <Timeline
          year="v2"
          title="Community Verification"
          desc="Added user verification, trust scores, real-time status, and multi-language support based on community feedback."
        />
        <Timeline
          year="v3"
          title="Today"
          desc="Full-featured platform with hunger mode, admin panel, volunteer system, organisation verification, and donation support. Growing every day."
        />
      </section>

      {/* Values */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>
          Our Values
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
            gap: 14,
          }}
        >
          {[
            {
              icon: "🙏",
              title: "Seva First",
              desc: "Service before self. Every decision is made with community benefit in mind.",
            },
            {
              icon: "🔓",
              title: "Always Free",
              desc: "The platform is free to use. Food is free. No ads, no paywalls, ever.",
            },
            {
              icon: "🛡️",
              title: "Trust & Safety",
              desc: "We actively protect against misuse while welcoming honest users.",
            },
            {
              icon: "🌐",
              title: "Inclusive",
              desc: "Multilingual, accessible, for everyone regardless of religion or background.",
            },
          ].map(({ icon, title, desc }) => (
            <div
              key={title}
              className="card"
              style={{ padding: 20, display: "flex", gap: 14 }}
            >
              <span style={{ fontSize: 28, flexShrink: 0 }}>{icon}</span>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                  {title}
                </h4>
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text2)",
                    lineHeight: 1.5,
                  }}
                >
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div
        style={{
          textAlign: "center",
          padding: "40px 20px",
          background: "linear-gradient(135deg,#FFF3E8,#FFE8CC)",
          borderRadius: 20,
          border: "1px solid rgba(255,107,0,.15)",
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
          Be Part of the Mission
        </h2>
        <p style={{ color: "var(--text2)", marginBottom: 24 }}>
          Add a langar, donate, volunteer, or just spread the word.
        </p>
        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Link to="/langars" className="btn-primary">
            🍽️ Find Langar
          </Link>
          <Link
            to="/donate"
            style={{
              display: "inline-flex",
              padding: "13px 24px",
              borderRadius: 14,
              background: "#059669",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              gap: 6,
            }}
          >
            💛 Donate
          </Link>
          <Link to="/contact" className="btn-ghost">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
