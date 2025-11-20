export interface IImage {
  location: string | undefined;
  key: string | undefined;
}

export interface IProduct {
  name: string;
  image: IImage;
  unitName: string; 
}
