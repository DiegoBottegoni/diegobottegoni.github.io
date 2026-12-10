import BannerTape from "./BannerTape";

export default function BannerSection() {
  return (
    <div className="flex flex-col bg-primary-d py-24">
      {/* Cinta de arriba: negra con letras blancas */}
      <BannerTape
        text="FULL-STACK DEVELOPER &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp; SUPER NERD &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp; BUILDING WEB APPS & BUSINESS SYSTEMS &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;"
        backgroundColor="#111827"
        textColor="#FFFFFF"
        angle={-3}
      />

      <BannerTape
        text="REACT & TYPESCRIPT &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp; NODE.JS & EXPRESS &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp; TURNING IDEAS INTO SOFTWARE &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp; ALWAYS LEARNING &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;"
        backgroundColor="#FFFFFF"
        textColor="#111827"
        angle={3}
        reverse
      />
    </div>
  );
}
