import { useState, useEffect, useRef } from "react";

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Election Commissioner",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    comment:
      "This e-voting platform has revolutionized our election process. The security features and user-friendly interface make it perfect for modern democratic participation.",
    rating: 5,
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "IT Security Specialist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael",
    comment:
      "The blockchain-based verification system gives me complete confidence in the integrity of the voting process. Outstanding security implementation.",
    rating: 5,
  },
  {
    id: 3,
    name: "Dr. Emily Rodriguez",
    role: "Political Science Professor",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emily",
    comment:
      "As someone who studies democratic processes, I'm impressed by how this platform maintains transparency while ensuring voter privacy. Truly innovative.",
    rating: 5,
  },
];

export default function TestimonialCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isHovered]);

  return (
    <section className="py-24 max-w-5xl mx-auto w-full">
      <div className="text-center mb-16 space-y-4">
        <h2 className="font-headline font-extrabold text-4xl md:text-5xl text-white">
          Trusted by <span className="text-secondary">Global Leaders</span>
        </h2>
        <p className="text-on-surface-variant font-light max-w-2xl mx-auto text-lg leading-relaxed">
          The E-VOTE Protocol is the foundation for secure community decisions across the digital frontier.
        </p>
      </div>

      <div 
        className="relative overflow-hidden px-4"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div 
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="min-w-full flex justify-center p-4">
              <div className="ceramic-card p-12 rounded-[32px] max-w-3xl w-full flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left relative group">
                <div className="absolute top-8 right-8 text-primary/20 group-hover:text-primary/40 transition-colors">
                  <span className="material-symbols-outlined text-6xl opacity-20">format_quote</span>
                </div>
                
                <div className="shrink-0 relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary p-1">
                    <img 
                      src={testimonial.avatar} 
                      alt={testimonial.name}
                      className="w-full h-full rounded-full object-cover border-4 border-[#0c0e10]"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-primary text-on-primary-fixed rounded-full p-1.5 shadow-lg">
                    <span className="material-symbols-outlined text-xs">verified</span>
                  </div>
                </div>

                <div className="space-y-6 flex-1">
                  <div className="flex gap-1 justify-center md:justify-start">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    ))}
                  </div>
                  <p className="text-white text-xl md:text-2xl font-body font-light italic leading-relaxed">
                    "{testimonial.comment}"
                  </p>
                  <div>
                    <div className="font-headline font-bold text-white text-lg">{testimonial.name}</div>
                    <div className="font-label text-primary text-[10px] uppercase tracking-widest mt-1">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-3 mt-12">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'w-12 bg-primary' : 'w-4 bg-white/10 hover:bg-white/20'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}