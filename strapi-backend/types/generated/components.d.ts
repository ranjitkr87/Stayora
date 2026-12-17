import type { Schema, Struct } from '@strapi/strapi';

export interface BookingGuestDetails extends Struct.ComponentSchema {
  collectionName: 'components_booking_guest_details';
  info: {
    displayName: 'Guest Details';
    icon: 'user';
  };
  attributes: {
    email: Schema.Attribute.Email & Schema.Attribute.Required;
    fullName: Schema.Attribute.String & Schema.Attribute.Required;
    phone: Schema.Attribute.String & Schema.Attribute.Required;
    specialRequests: Schema.Attribute.Text;
  };
}

export interface SharedAmenityItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_amenity_items';
  info: {
    displayName: 'Amenity Item';
    icon: 'check';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedContactInfo extends Struct.ComponentSchema {
  collectionName: 'components_shared_contact_infos';
  info: {
    displayName: 'Contact Info';
    icon: 'phone';
  };
  attributes: {
    conciergeHours: Schema.Attribute.String;
    email: Schema.Attribute.Email & Schema.Attribute.Required;
    officeAddress: Schema.Attribute.String & Schema.Attribute.Required;
    phone: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedEditorialStory extends Struct.ComponentSchema {
  collectionName: 'components_shared_editorial_stories';
  info: {
    displayName: 'Editorial Story';
    icon: 'book';
  };
  attributes: {
    destinationSlug: Schema.Attribute.String;
    hotelSlug: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    kicker: Schema.Attribute.String & Schema.Attribute.Required;
    readTime: Schema.Attribute.String;
    summary: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'booking.guest-details': BookingGuestDetails;
      'shared.amenity-item': SharedAmenityItem;
      'shared.contact-info': SharedContactInfo;
      'shared.editorial-story': SharedEditorialStory;
    }
  }
}
