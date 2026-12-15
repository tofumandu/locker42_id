(function () {
    const archive = window.LOCKER42_EVENT_ARCHIVE;
    const eventsGrid = document.getElementById("events-grid");

    function showArchiveError(container, message) {
        const status = document.createElement("p");
        status.className = "event-gallery-status";
        status.textContent = message;
        container.appendChild(status);
    }

    if (!Array.isArray(archive)) {
        const container = eventsGrid || document.getElementById("event-gallery-groups");
        if (container) showArchiveError(container, "Could not load the event archive.");
        return;
    }

    if (eventsGrid) {
        if (archive.length === 0) {
            showArchiveError(eventsGrid, "No events have been added to the archive yet.");
            return;
        }

        const fragment = document.createDocumentFragment();
        archive.forEach((event) => {
            const card = document.createElement("a");
            card.className = "event-card";
            card.href = `event-pages/${event.id}.html`;
            card.setAttribute(
                "aria-label",
                `${event.title}${event.description ? `: ${event.description}` : ""}. View gallery.`
            );

            const cover = document.createElement("img");
            cover.className = "event-card__cover";
            cover.src = event.cover;
            cover.alt = "";
            cover.loading = "lazy";
            cover.setAttribute("aria-hidden", "true");
            card.appendChild(cover);

            const number = document.createElement("span");
            number.className = "event-card__number";
            number.textContent = event.id;
            card.appendChild(number);

            const title = document.createElement("h2");
            title.textContent = event.title;
            card.appendChild(title);

            if (event.description) {
                const description = document.createElement("p");
                description.textContent = event.description;
                card.appendChild(description);
            }

            fragment.appendChild(card);
        });

        eventsGrid.replaceChildren(fragment);
        return;
    }

    const galleryGroups = document.getElementById("event-gallery-groups");
    if (!galleryGroups) return;

    const eventId = document.body.dataset.eventId;
    const event = archive.find((item) => item.id === eventId);
    if (!event) {
        document.title = "Event Not Found | LOCKER42_ID";
        showArchiveError(galleryGroups, "This event could not be found in the archive.");
        return;
    }

    document.title = `${event.title} | LOCKER42_ID`;
    document.getElementById("event-number").textContent = `EVENT ${event.id}`;
    document.getElementById("event-title").textContent = event.title;

    const description = document.getElementById("event-description");
    description.textContent = event.description;
    description.hidden = !event.description;

    if (event.galleries.length === 0) {
        showArchiveError(galleryGroups, "Photos and videos for this event will be added soon.");
        return;
    }

    const photoLightbox = document.createElement("dialog");
    photoLightbox.className = "photo-lightbox";
    photoLightbox.setAttribute("aria-label", "Enlarged event photo");

    const closeButton = document.createElement("button");
    closeButton.className = "photo-lightbox__close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close enlarged photo");
    closeButton.textContent = "×";
    closeButton.addEventListener("click", () => photoLightbox.close());

    const enlargedPhoto = document.createElement("img");
    enlargedPhoto.className = "photo-lightbox__image";
    photoLightbox.append(closeButton, enlargedPhoto);
    photoLightbox.addEventListener("click", (clickEvent) => {
        if (clickEvent.target === photoLightbox) photoLightbox.close();
    });
    photoLightbox.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Escape") {
            keyEvent.preventDefault();
            photoLightbox.close();
        }
    });
    photoLightbox.addEventListener("close", () => enlargedPhoto.removeAttribute("src"));
    document.body.appendChild(photoLightbox);

    event.galleries.forEach((gallery) => {
        const section = document.createElement("section");
        section.className = "gallery-section";

        const heading = document.createElement("h2");
        heading.textContent = gallery.title;
        section.appendChild(heading);

        const grid = document.createElement("div");
        grid.className = "gallery-grid";

        gallery.items.forEach((item, index) => {
            const figure = document.createElement("figure");
            figure.className = item.type === "video" ? "gallery-item gallery-item--video" : "gallery-item";
            const itemUrl = `../${item.src}`;

            if (item.type === "video") {
                const video = document.createElement("video");
                video.controls = true;
                video.preload = "none";
                video.playsInline = true;
                video.setAttribute("aria-label", `${event.title}, ${gallery.title}, video ${index + 1}`);

                const source = document.createElement("source");
                source.src = itemUrl;
                source.type = "video/mp4";
                video.appendChild(source);
                figure.appendChild(video);

                const videoLink = document.createElement("a");
                videoLink.className = "gallery-video-link";
                videoLink.href = itemUrl;
                videoLink.target = "_blank";
                videoLink.rel = "noopener noreferrer";
                videoLink.textContent = "Open video file";
                figure.appendChild(videoLink);
            } else {
                const link = document.createElement("a");
                link.href = itemUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                const imageAlt = `${event.title} - ${gallery.title} photo ${index + 1}`;
                link.setAttribute("aria-label", `Open photo ${index + 1} from ${gallery.title}`);
                link.addEventListener("click", (clickEvent) => {
                    clickEvent.preventDefault();
                    enlargedPhoto.src = itemUrl;
                    enlargedPhoto.alt = imageAlt;
                    photoLightbox.showModal();
                });

                const image = document.createElement("img");
                image.src = itemUrl;
                image.alt = imageAlt;
                image.loading = "lazy";
                image.decoding = "async";
                link.appendChild(image);
                figure.appendChild(link);
            }

            grid.appendChild(figure);
        });

        section.appendChild(grid);
        galleryGroups.appendChild(section);
    });
})();
