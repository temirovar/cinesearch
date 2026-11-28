"use client";

import { A11y, FreeMode, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/navigation";

import { PersonCard } from "@/components/person/PersonCard";
import { useI18n } from "@/providers/I18nProvider";

export interface CarouselPerson {
  id: number;
  name: string;
  profilePath: string | null;
  role: string;
  key: string;
}

/** Swiper carousel of people (top-billed cast, known-for credits...). */
export function CastCarousel({
  people,
  label,
}: {
  people: CarouselPerson[];
  label: string;
}) {
  const { dict } = useI18n();
  return (
    <Swiper
      modules={[Navigation, FreeMode, A11y]}
      slidesPerView="auto"
      spaceBetween={16}
      freeMode
      navigation
      a11y={{
        containerMessage: label,
        prevSlideMessage: dict.common.previous,
        nextSlideMessage: dict.common.next,
      }}
      className="swiper-themed !pb-1"
    >
      {people.map((person) => (
        <SwiperSlide key={person.key} className="!w-[130px] sm:!w-[150px]">
          <PersonCard
            id={person.id}
            name={person.name}
            profilePath={person.profilePath}
            subtitle={person.role || undefined}
            sizes="150px"
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
