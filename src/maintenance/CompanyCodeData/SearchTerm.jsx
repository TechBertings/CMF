import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const SearchTerm = () => {
  const config = {
    tableName: 'SearchTerm',
    title: 'Search Term',
    singularTitle: '',
    codePrefix: 'ST',
    codeField: 'SearchTermCode',
    nameField: 'SearchTerm',
    placeholder: 'e.g., SALES '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default SearchTerm;