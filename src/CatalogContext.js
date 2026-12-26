import {createContext,useContext} from "react";
export const CatalogContext=createContext({subjects:[],companies:[]});
export function useCatalog(){return useContext(CatalogContext)}
