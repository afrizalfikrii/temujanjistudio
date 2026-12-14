import { HeartIcon, MessageIcon, PhoneIcon, ShareIcon } from "./Icons";

const benefits = [
  {
    icon: <HeartIcon />,
    title: "Beautiful & premium",
    text: "Desain yang dirancang dengan detail, rasa, dan estetika yang berkelas.",
  },
  {
    icon: <PhoneIcon />,
    title: "Mobile-friendly",
    text: "Pengalaman visual yang nyaman dan intuitif di layar perangkatmu.",
  },
  {
    icon: <MessageIcon />,
    title: "Interactive moments",
    text: "Opsi RSVP dan ucapan tamu untuk pengalaman yang lebih personal.",
  },
  {
    icon: <ShareIcon />,
    title: "Easy to share",
    text: "Bagikan momen istimewamu dengan mudah melalui satu tautan.",
  },
];

export function BenefitsSection() {
  return (
    <section className="benefits section-pad" data-reveal="">
      <div className="section-heading centered">
        <p className="eyebrow">The Details Matter</p>
        <h2>More Than Just an Invitation</h2>
      </div>
      <div className="benefit-grid">
        {benefits.map((item, index) => (
          <div className="benefit" key={item.title}>
            <div className="icon-wrap">{item.icon}</div>
            <span>0{index + 1}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
