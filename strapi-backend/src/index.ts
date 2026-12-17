export default {
  async bootstrap({ strapi }: { strapi: any }) {
    // 1. Configure public permissions
    const publicRole = await strapi.db
      .query("plugin::users-permissions.role")
      .findOne({ where: { type: "public" } });

    if (publicRole) {
      const publicActions = [
        "api::destination.destination.find",
        "api::destination.destination.findOne",
        "api::hotel.hotel.find",
        "api::hotel.hotel.findOne",
        "api::room-type.room-type.find",
        "api::room-type.room-type.findOne",
        "api::review.review.find",
        "api::site-setting.site-setting.find",
        "api::booking.booking.create",
        "api::booking.booking.findOne",
        "api::booking.booking.checkAvailability",
        "api::contact-inquiry.contact-inquiry.create",
      ];

      for (const action of publicActions) {
        const existing = await strapi.db
          .query("plugin::users-permissions.permission")
          .findOne({ where: { action, role: publicRole.id } });

        if (!existing) {
          await strapi.db.query("plugin::users-permissions.permission").create({
            data: { action, role: publicRole.id },
          });
        }
      }
    }

    // 2. Helper: find an existing published document
    // or create it if it does not exist.
    const getOrCreate = async (uid: string, slug: string, data: any) => {
      const existing = await strapi.documents(uid).findFirst({
        filters: { slug },
        status: "published",
      });

      if (existing) {
        return existing;
      }

      return await strapi.documents(uid).create({
        data,
        status: "published",
      });
    };

    // 3. Create destinations
    const destinations = [
      {
        name: "Munnar",
        slug: "munnar",
        region: "Idukki, Kerala",
        tagline: "Escape to the misty hills",
        description:
          "Discover Munnar's sprawling tea plantations, mist-covered mountains and peaceful hill retreats.",
        bestSeason: "September to March",
        featured: true,
      },
      {
        name: "Alleppey",
        slug: "alleppey",
        region: "Alappuzha, Kerala",
        tagline: "Discover the beauty of the backwaters",
        description:
          "Experience Kerala's famous backwaters, peaceful canals, houseboats and beautiful waterfront stays.",
        bestSeason: "October to March",
        featured: true,
      },
      {
        name: "Wayanad",
        slug: "wayanad",
        region: "Wayanad, Kerala",
        tagline: "Find your escape in the wilderness",
        description:
          "Explore lush green hills, waterfalls, forests and peaceful nature retreats in the Western Ghats.",
        bestSeason: "October to May",
        featured: true,
      },
    ];

    const destinationDocs: Record<string, any> = {};

    for (const destination of destinations) {
      destinationDocs[destination.slug] = await getOrCreate(
        "api::destination.destination",
        destination.slug,
        destination,
      );
    }

    // 4. Create hotels and their room types
    const hotels = [
      {
        slug: "misty-mountain-retreat",
        name: "Misty Mountain Retreat",
        destinationSlug: "munnar",
        description:
          "A peaceful mountain retreat surrounded by Munnar's lush tea plantations, offering scenic valley views, comfortable rooms and warm hospitality.",
        editorialNote:
          "Wake up to mist-covered hills and breathtaking tea garden views.",
        address: "Chithirapuram, Munnar, Kerala",
        coordinatesLabel: "Munnar, Idukki",
        category: "Hillside Retreat",
        featured: true,
        rooms: [
          {
            name: "Deluxe Valley View Room",
            description:
              "A comfortable room with beautiful valley views, ideal for couples and solo travellers.",
            maxOccupancy: 2,
            bedConfiguration: "1 King Bed",
            roomSizeSqM: 32,
            basePrice: 4500,
            totalInventory: 5,
          },
          {
            name: "Premium Family Suite",
            description:
              "A spacious family suite with generous living space and scenic mountain surroundings.",
            maxOccupancy: 4,
            bedConfiguration: "1 King Bed + 2 Single Beds",
            roomSizeSqM: 48,
            basePrice: 7000,
            totalInventory: 3,
          },
        ],
      },
      {
        slug: "backwater-bliss-resort",
        name: "Backwater Bliss Resort",
        destinationSlug: "alleppey",
        description:
          "A relaxing waterfront resort surrounded by Kerala's famous backwaters and lush tropical greenery.",
        editorialNote: "Experience peaceful mornings beside the backwaters.",
        address: "Punnamada, Alappuzha, Kerala",
        coordinatesLabel: "Alleppey, Kerala",
        category: "Coastal Villa",
        featured: true,
        rooms: [
          {
            name: "Backwater Deluxe Cottage",
            description:
              "A private cottage offering a relaxing stay close to the beautiful backwaters.",
            maxOccupancy: 2,
            bedConfiguration: "1 King Bed",
            roomSizeSqM: 35,
            basePrice: 5500,
            totalInventory: 4,
          },
          {
            name: "Premium Family Cottage",
            description:
              "A spacious waterfront cottage designed for families and small groups.",
            maxOccupancy: 4,
            bedConfiguration: "1 King Bed + 2 Single Beds",
            roomSizeSqM: 50,
            basePrice: 8500,
            totalInventory: 2,
          },
        ],
      },
      {
        slug: "wayanad-forest-escape",
        name: "Wayanad Forest Escape",
        destinationSlug: "wayanad",
        description:
          "A peaceful nature retreat surrounded by the lush forests and rolling hills of Wayanad.",
        editorialNote:
          "Wake up to birdsong and the beauty of Wayanad wilderness.",
        address: "Vythiri, Wayanad, Kerala",
        coordinatesLabel: "Wayanad, Kerala",
        category: "Forest Sanctuary",
        featured: true,
        rooms: [
          {
            name: "Forest View Deluxe Room",
            description:
              "A relaxing room with forest surroundings and comfortable modern amenities.",
            maxOccupancy: 2,
            bedConfiguration: "1 King Bed",
            roomSizeSqM: 34,
            basePrice: 5000,
            totalInventory: 5,
          },
          {
            name: "Premium Forest Family Suite",
            description:
              "A spacious family suite surrounded by peaceful forest landscapes.",
            maxOccupancy: 4,
            bedConfiguration: "1 King Bed + 2 Single Beds",
            roomSizeSqM: 52,
            basePrice: 8000,
            totalInventory: 3,
          },
        ],
      },
    ];

    const hotelDocs: Record<string, any> = {};

    for (const hotel of hotels) {
      const destination = destinationDocs[hotel.destinationSlug];

      const hotelDoc = await getOrCreate("api::hotel.hotel", hotel.slug, {
        name: hotel.name,
        slug: hotel.slug,
        description: hotel.description,
        editorialNote: hotel.editorialNote,
        address: hotel.address,
        coordinatesLabel: hotel.coordinatesLabel,
        category: hotel.category,
        checkInTime: "14:00",
        checkOutTime: "11:00",
        cancellationPolicy: "Free cancellation up to 48 hours before check-in.",
        featured: hotel.featured,
        isSampleData: true,
        destination: {
          connect: [{ documentId: destination.documentId }],
        },
      });

      hotelDocs[hotel.slug] = hotelDoc;

      // 5. Create room types for each hotel
      for (const room of hotel.rooms) {
        const roomSlug = `${hotel.slug}-${room.name}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        const existingRoom = await strapi
          .documents("api::room-type.room-type")
          .findFirst({
            filters: {
              name: room.name,
              hotel: { documentId: hotelDoc.documentId },
            },
            status: "published",
          });

        if (!existingRoom) {
          await strapi.documents("api::room-type.room-type").create({
            data: {
              name: room.name,
              description: room.description,
              maxOccupancy: room.maxOccupancy,
              bedConfiguration: room.bedConfiguration,
              roomSizeSqM: room.roomSizeSqM,
              basePrice: room.basePrice,
              totalInventory: room.totalInventory,
              hotel: {
                connect: [{ documentId: hotelDoc.documentId }],
              },
            },
            status: "published",
          });

          strapi.log.info(`Created room type: ${roomSlug}`);
        }
      }
    }

    // 6. Create fictional sample reviews
    const reviews = [
      {
        hotelSlug: "misty-mountain-retreat",
        guestName: "Ananya Menon",
        originCity: "Kochi",
        rating: 5,
        title: "A beautiful mountain escape",
        reviewContent:
          "We loved the peaceful surroundings and beautiful mountain views. The room was comfortable and the hospitality was excellent.",
        reviewDate: "2026-11-12",
      },
      {
        hotelSlug: "misty-mountain-retreat",
        guestName: "Rahul Nair",
        originCity: "Bengaluru",
        rating: 4,
        title: "Lovely views and relaxing stay",
        reviewContent:
          "A wonderful place to unwind. The surroundings were beautiful and the overall experience was relaxing.",
        reviewDate: "2026-10-20",
      },
      {
        hotelSlug: "backwater-bliss-resort",
        guestName: "Meera Krishnan",
        originCity: "Chennai",
        rating: 5,
        title: "Peaceful backwater experience",
        reviewContent:
          "The waterfront setting was lovely. We enjoyed the calm atmosphere and the comfortable cottage.",
        reviewDate: "2026-11-08",
      },
      {
        hotelSlug: "backwater-bliss-resort",
        guestName: "Arjun Thomas",
        originCity: "Kochi",
        rating: 4,
        title: "A relaxing family holiday",
        reviewContent:
          "A pleasant stay with beautiful surroundings. A great base for experiencing the Alleppey backwaters.",
        reviewDate: "2026-10-15",
      },
      {
        hotelSlug: "wayanad-forest-escape",
        guestName: "Priya Shah",
        originCity: "Mumbai",
        rating: 5,
        title: "Surrounded by nature",
        reviewContent:
          "We enjoyed the peaceful forest setting and fresh air. The property made for a wonderful nature break.",
        reviewDate: "2026-11-15",
      },
      {
        hotelSlug: "wayanad-forest-escape",
        guestName: "Vishnu Raj",
        originCity: "Thiruvananthapuram",
        rating: 4,
        title: "A refreshing getaway",
        reviewContent:
          "A comfortable stay in a beautiful location. Perfect for anyone looking to spend time away from the city.",
        reviewDate: "2026-10-25",
      },
    ];

    for (const review of reviews) {
      const hotel = hotelDocs[review.hotelSlug];

      const existingReview = await strapi
        .documents("api::review.review")
        .findFirst({
          filters: {
            title: review.title,
            hotel: { documentId: hotel.documentId },
          },
          status: "published",
        });

      if (!existingReview) {
        await strapi.documents("api::review.review").create({
          data: {
            guestName: review.guestName,
            originCity: review.originCity,
            rating: review.rating,
            title: review.title,
            reviewContent: review.reviewContent,
            reviewDate: review.reviewDate,
            hotel: {
              connect: [{ documentId: hotel.documentId }],
            },
          },
          status: "published",
        });
      }
    }

    strapi.log.info(
      "Stayora sample data seeding completed. All sample reviews are fictional.",
    );
  },
};
