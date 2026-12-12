/** One of Jia Wei's photos, with its real size for the full screen viewer */
export interface GalleryPhoto {
  src: string;
  width: number;
  height: number;
}

// The photos on the home page: a fan under the bio, and on a wide screen
// scattered in among the ventures around it instead
export const GALLERY_PHOTOS: readonly GalleryPhoto[] = [
  { src: "/images/gallery/0.JPG", width: 1600, height: 1067 },
  { src: "/images/gallery/1.JPG", width: 1067, height: 1600 },
  { src: "/images/gallery/2.JPG", width: 1067, height: 1600 },
  { src: "/images/gallery/3.JPG", width: 1200, height: 1600 },
  { src: "/images/gallery/4.JPG", width: 1200, height: 1600 },
  { src: "/images/gallery/5.JPG", width: 1600, height: 1067 },
];
