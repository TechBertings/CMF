import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const SalesDistrict = () => {
  const config = {
    tableName: 'SalesDistrict',
    title: 'Sales District',
    singularTitle: '',
    codePrefix: 'SD',
    codeField: 'SalesDistrictCode',
    nameField: 'SalesDistrict',
    placeholder: 'e.g., GMA, NL, SL '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default SalesDistrict;