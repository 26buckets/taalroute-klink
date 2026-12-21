import Image from './compact-image';

export function ClassroomBrand() {
  return (
    <span className="kpd-brand">
      <span className="sr-only">Klink+docent</span>
      <Image
        src="/taalroute-menu/klink.svg"
        alt=""
        width={70.48}
        height={24}
        preload
      />
      <span aria-hidden="true">+</span>
      <Image
        src="/taalroute-menu/klink-docent-suffix.svg"
        alt=""
        width={104.76}
        height={24}
        preload
      />
    </span>
  );
}
