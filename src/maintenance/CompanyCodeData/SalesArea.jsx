import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const SalesArea = () => {
  const config = {
    tableName: 'SalesArea',
    title: 'Sales Area',
    singularTitle: '',
    codePrefix: 'SA',
    codeField: 'SalesAreaCode',
    nameField: 'SalesArea',
    placeholder: 'e.g., GMA, NL, SL '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default SalesArea;